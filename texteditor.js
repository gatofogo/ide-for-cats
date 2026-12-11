require.config({
  paths: {
    vs: 'https://cdn.jsdelivr.net/npm/monaco-editor@0.52.0/min/vs'
  }
});
let editor=null
require(['vs/editor/editor.main'], function () {
  editor = monaco.editor.create(document.getElementById('container'), {
    value: [
      'console.log("hello world")'
    ].join('\n'),
    language: 'javascript',
    theme: 'vs-dark',
    automaticLayout: true
  });
  editor.arquivo=["main.js"]   //variavel custumizada, como está em um struct e o monaco não sabe que existe eu posso usufruir um pouco
  editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, save_file)
});

function open_file(path1,path2=[]){ // a mas pq dois path: pq vai ter comando para abrir no editor
    let the_path=[...path1,...path2]
    let file=resolvePath(the_path)//depois adicionar um event listener no arquivo para caso ele seja destruido
    if(!file || file instanceof Folder)return
    editor.arquivo=the_path
    editor.setValue(file.content)
    let model=editor.getModel()
    let lenguage="javascript"
    for(let key in linguas){
      if(file.name.endsWith(key)){
        lenguage=linguas[key]
        break
      }
    }
    if(model){
      monaco.editor.setModelLanguage(model,lenguage);
    }
}

function save_file(){
    let file=resolvePath(editor.arquivo)
    if(!file)return //depois vou achar um metodo melhor, talvez criar o arquivo
    let the_string=editor.getValue();
    file.write(the_string,false)
}
//odeio colocar var sem querer por causa do custume que o gms2 me deu
