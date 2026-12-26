const nil=null
let linguas={".js":"javascript",".py":"python",".run":"run",".html":"html",".css":"css"}
let linguagems_para_ambientes={html:true,javascript:false,python:false,css:false,run:false}
function rng(min,max){
    //a muito tempo atras eu cheguei a essa conclusão sem pesquizar, agora está memorizado
    return Math.random()*(max-min)+min
}
//uns bgl temporario
let term=null
let editor=null

function run_file(){
    save_file()
    let language=editor.getModel().getLanguageId()
    if(linguagems_para_ambientes[language]){
        if(!ambientes["editor;ambient"]){// ponto e virgula para quem estiver no terminal não poder mecher no ambient
            ambientes["editor;ambient"]=new Ambient(language)
        }
        if(ambientes["editor;ambient"].linguagem!=language){
            ambientes["editor;ambient"].delete()
            ambientes["editor;ambient"]=new Ambient(language)
        }
        ambientes["editor;ambient"].run(resolvePath(editor.arquivo))
        document.getElementById("runButton").style="display: none;"
        document.getElementById("stopButton").style="display: inline;"
        document.getElementById("restartButton").style="display: inline;"
    }
}
function rerun_file(){ // isso pode dar dor de cabeça depois, depois vou colocar mais coisas de segurança
    ambientes["editor;ambient"].stop()
    ambientes["editor;ambient"].run(resolvePath(editor.arquivo))
}
function stop_file(){
    ambientes["editor;ambient"].stop()
    document.getElementById("runButton").style="display: inline;"
    document.getElementById("stopButton").style="display: none;"
    document.getElementById("restartButton").style="display: none;"
}

document.getElementById("editor").addEventListener("click",(e)=>{
    const pop_ups=document.getElementsByClassName("pop-up")
    const menus=document.getElementsByClassName("menu")
    const tudo=[...pop_ups,...menus]
    for(const i of tudo){
        i.style="display: none;"
    }
})