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