class Ambient{
    constructor(linguagem){
        this.listeners={run:[],stop:[],delete:[]}
        this.linguagem=linguagem
        this.running=false
        this.links={}
        const iframe=document.createElement("iframe")
        this.iframe=iframe
        iframe.src = ''//nothing here
        iframe.sandbox = ''//nothing run before run
        iframe.style='display:none;'//some com o bgl, aparece com ele depois
        iframe.classList.add("element")
        iframe.addEventListener('load', () => {
            if(!this.running)return
            const win = iframe.contentWindow;
            if(!win)return
            this.resolveFiles(win)
            this.connectTerm(win)
        })
        document.getElementById("container").appendChild(iframe)
    }
    run(file){
        if(file instanceof Folder || this.running)return
        if(this.linguagem=="html"){
            this.iframe.style=''
            document.getElementById('texteditor').style='display:none;'
        }
        this.links=get_links(root)
        this.running=true
        this.iframe.sandbox="allow-scripts allow-same-origin"
        const doc=new DOMParser().parseFromString(file.content,"text/html")
        this.resolveContent(doc,get_parent_path(file))
        window.ambienteRodando=this
        const script=doc.createElement("script")
        script.textContent = "parent.ambienteRodando.resolveFiles(window); parent.ambienteRodando.connectTerm(window)"
        doc.head.prepend(script)
        let final=doc.documentElement.outerHTML
        if(file.content.toLowerCase().startsWith("<!doctype html>")){final="<!DOCTYPE html>\n"+final}
        this.iframe.srcdoc=final
        for(const i of this.listeners.run){
            i(file)
        }
    }
    stop(){
        if(!this.running)return
        this.iframe.sandbox = ''//stop running scripts
        for(let i in this.links){
            URL.revokeObjectURL(this.links[i])
        }
        if(this.linguagem=="html"){
            this.iframe.style='display:none;'
            this.iframe.srcdoc = ''
            document.getElementById('texteditor').style=''
        }
        this.running=false
        for(const i of this.listeners.stop){
            i()
        }
    } 
    delete(){
        this.stop()//run if it's still runing
        for(let i in this.links){
            URL.revokeObjectURL(this.links[i])//make sure the url is deleted
        }
        this.iframe.remove()
        for(const i of this.listeners.delete){
            i()
        }
    }
    addListener(event,func){
        if(!this.listeners[event])return
        this.listeners[event].push(func)
    }
    clearListener(event){
        if(!this.listeners[event])return
        this.listeners[event]=[]
    }

    resolveBlobUrl(originalPath){
        if(typeof originalPath!=="string")return originalPath
        if(originalPath.startsWith("blob:"))return originalPath
        const base = originalPath.startsWith("/") ? "/root" : this.baseDir
        const chave = normalizePath(base + "/" + originalPath)
        if(this.links[chave])return this.links[chave]

        return originalPath
    }

    //changes
    resolveContent(doc,initial_path){
        initial_path.pop()
        this.baseDir = "/" + initial_path.join("/")
        const srcs=doc.querySelectorAll("[src]")
        srcs.forEach((el)=>{
            const atual=el.getAttribute("src")
            el.setAttribute("src",this.resolveBlobUrl(atual))
        })
        const hrefs=doc.querySelectorAll("a[href], link[href]")
        hrefs.forEach((el)=>{
            const atual=el.getAttribute("href")
            el.setAttribute("href",this.resolveBlobUrl(atual))
        })
    }
    resolveFiles(win){
        const fetchOriginal=win.fetch.bind(win)
        const self = this
        win.fetch=function(input, init){
            if(typeof input==="string"){
                return fetchOriginal(self.resolveBlobUrl(input), init);
            }
            return fetchOriginal(input, init);
        }
    }
    connectTerm(win){
        ['log','warn','error'].forEach(element => {
            const original=win.console[element]
            win.console[element]=(...args)=>{
                //lindo um lambda dentro n?
                term.writeln(`[${element}] ${function(args){
                    return args
                    .map((item) => (typeof item === 'object' ? JSON.stringify(item) : String(item)))
                    .join(' ');}(args)}`) // term vem do xterm
                original.apply(win.console, args)
            }
        });
        win.addEventListener('error', (e) => {
            term.writeln('uncaught '+[e.message]);
            this.stop()
        });
    }
}

const ambientes={}
let ambiente_atual=""