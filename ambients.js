class ambient{
    constructor(linguagem){
        this.termConnected=false
        this.linguagem=linguagem
        const iframe=document.createElement("iframe")
        iframe.src = ''//nothing here
        iframe.sandbox = 'allow-scripts allow-same-origin'//here it's something
        iframe.style='display:none;'//some com o bgl, aparece com ele depois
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
            this.iframe=iframe
        })
        document.getElementById("conteiner").appendChild(iframe)
    }
    run(file){
        
    }
    delete(){
        //are you an admin?
    }
}