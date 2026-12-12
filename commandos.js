//front
const term = new Terminal({
  cursorBlink: true,
  theme: { background: '#1e1e1e' }
});

term.open(document.getElementById('terminal'));
term.writeln('Terminal pronto! Digite "help" ou "clear".');
term.write('$ ');

// semi
term.onData((tecla) => {
  if (tecla === '\r') { // Enter
    term.writeln('');
    executarComando(linhaAtual.trim());
    linhaAtual = '';
    term.write('$ ');
  } else if (tecla === '\u007F') { // Backspace
    if (linhaAtual.length > 0) {
      linhaAtual = linhaAtual.slice(0, -1);
      term.write('\b \b'); // Apaga visualmente no terminal
    }
  } else {
    linhaAtual += tecla;
    term.write(tecla); // Mostra o que foi digitado
  }
});

//back end
const comandos={help:{}} //parei aqui
const variaveis={}

let caminho=[]
let linhaAtual = ''

function executarComando(cmd) {
  //bagulha as variaveis
  let cmd_bgl=""
  let varia=""
  let in_varia=false
  for(let i=0;i<cmd.length;  i++){
    if(in_varia){
        if(cmd[i]=="%"){
            in_varia=false
            cmd_bgl=cmd_bgl+variaveis[varia]
            varia=""
            continue
        }
        varia=varia+cmd[i]
    }else{
        if(cmd[i]=="%"){
            in_varia=true
            continue
        }else if(cmd[i]==";"){
            executarComando(cmd_bgl)
            cmd_bgl=""
            continue
        }
        if(cmd[i]!=' ' || cmd_bgl || varia )cmd_bgl=cmd_bgl+cmd[i]
    }
  }
  let args=cmd_bgl.split(" ")

/*

  if (cmd_bgl === 'help') {
    term.writeln('Comando | Argumentos | acão')
    term.writeln('')
    term.writeln('help      Comando      mostra o que o comando faz')
    term.writeln('clear     nil          limpa tela')
    term.writeln('ls        path         mostra pastas e arquivos do caminho especificado')
    term.writeln('echo      texto        mostra o texto digitado')
    term.writeln('rem       nome        exclui o item especificado')
    term.writeln('mkdir     nome        cria uma pasta sem conteudo')
    term.writeln('mkfile    nome        cria um arquivo sem conteudo')
    term.writeln('')
  } else if (cmd_bgl === 'clear') {
    term.clear()
  } else if(cmd_bgl.slice(0,2)=='cd'){
    if(cmd_bgl[2]==' ' && cmd_bgl.length>3){
      if(cmd_bgl=='cd ..'){caminho.pop(); return}
      let folder_path=get_path(cmd_bgl.slice(3),caminho)
      let folder=resolvePath(folder_path)
      if(folder)caminho=[...caminho,...folder_path]
    }
  } else if(cmd_bgl.slice(0,5)==='mkdir'){
    if(cmd_bgl.length<6)return
    let folder=resolvePath(caminho)
    if(!folder)return
    let folder2=folder.add(new Folder(cmd_bgl.slice(6)))
    if (!folder2)return
    term.writeln("criado com sucesso")
  } else if(cmd_bgl.slice(0,6)==='mkfile'){
    if(cmd_bgl.length<7)return
    let folder=resolvePath(caminho)
    if(!folder)return
    let file=folder.add(new File(cmd_bgl.slice(7)))
    if (!file)return
    term.writeln("criado com sucesso")
  } else if(cmd_bgl.slice(0,3)=='rem'){
    if(cmd_bgl.length<5)return
    let folder=resolvePath(caminho)
    if(!folder)return
    let path=get_path(cmd_bgl.slice(4))
    let last=path.pop()
    if(path.length > 0){
      let folder2=resolvePath(path,folder)
      if(!folder2){
        term.writeln("o caminho não existe") //aqui está bugado, marcando para depois
        return
      }
      folder2.remove(last)
    }else{
      folder.remove(last)
    }
  } else if (cmd_bgl.slice(0,2) === 'ls') {
    if(cmd_bgl[2]==' '){
      let folder1=resolvePath(caminho)
      if(!folder1)return //entenda, não é por mal, mas quero usar antes de ser usavel a nivel de corporação
      let folder2=resolvePath(get_path(cmd_bgl.slice(3)),folder1)
      if(!folder2)return
      term.writeln("nome  |  tipo")
      for(let i in folder2.content){
        if(folder2.content[i] instanceof Folder)term.writeln(folder2.content[i].name+"  pasta");else term.writeln(folder2.content[i].name+"  arquivo")
      } //sim, eu sei q n segui boas praticas
      term.writeln("")
    }else if(cmd_bgl.length==2){
      let folder1=resolvePath(caminho)
      term.writeln("nome  |  tipo")
      for(let i in folder1.content){
        if(folder1.content[i] instanceof Folder)term.writeln(folder1.content[i].name+"  pasta");else term.writeln(folder1.content[i].name+"  arquivo")
      }
      term.writeln("")
    }
  }else if (cmd_bgl.slice(0,3) === 'cat') {
    if(cmd_bgl[3]==' '){
      let folder1=resolvePath(caminho)
      let file1=resolvePath(get_path(cmd_bgl.slice(4)),folder1)
      if(file1)term.writeln(file1.content)
      term.writeln("")
    }else{
      term.writeln("arquivo não existente")
      term.writeln("")
    }
  }else if(cmd_bgl.slice(0,4)==='echo'){
    if(cmd_bgl[4]==='.'){
        term.writeln('') //ainda falta a parte de declaração de variavel par aficar realmente util
    }else{
        term.writeln(cmd_bgl.slice(5))
    }
  } else if (cmd_bgl !== '') {
    term.writeln(`Comando não encontrado: ${cmd_bgl}, dê "help" para ver os comandos.`)
  }*/
}
