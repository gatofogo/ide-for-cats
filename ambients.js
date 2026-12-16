class ambient{
    constructor(linguagem){
        this.termConnected=false
        this.linguagem=linguagem
        this.running=false
        const iframe=document.createElement("iframe")
        this.iframe=iframe
        iframe.src = ''//nothing here
        iframe.sandbox = 'allow-scripts allow-same-origin'//here it's something
        iframe.style='display:none;'//some com o bgl, aparece com ele depois
        iframe.classList=["element"]
        iframe.addEventListener('load', () => {
            const win=iframe.contentWindow;
            if(!win || this.termConnected)return
            this.termConnected=true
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
            });
        })
        document.getElementById("conteiner").appendChild(iframe)
    }
    run(file){
        if(file instanceof Folder || this.running)return
        if(this.linguagem=="html"){
            this.iframe.style=''
            document.getElementById('texteditor').style='display:none;'
        }
        this.links=get_links(root)
        this.iframe.src=this.links["/"+path_to_string(get_parent_path(file))]
        this.running=true
    }
    stop(){
        if(!this.running)return
        for(let i in this.links){
            URL.revokeObjectURL(this.links[i])
        }
        if(this.linguagem=="html"){
            this.iframe.style='display:none;'
            this.iframe.src=''
            document.getElementById('texteditor').style=''
        }
        this.running=false
    } 
    delete(){
        this.stop()//run if it's still runing
        for(let i in this.links){
            URL.revokeObjectURL(this.links[i])//make sure the url is deleted
        }
        this.iframe.remove()
    }
}

const ambientes={}