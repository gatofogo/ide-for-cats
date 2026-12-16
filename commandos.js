//front
term = new Terminal({
  cursorBlink: true,
  theme: { background: '#1e1e1e' }
});

// semi
let caminho=[]
let linhaAtual = ''

term.onData((tecla) => {
  if (tecla === '\r') { // Enter
    term.writeln('');
    executarComando(linhaAtual.trim());
    linhaAtual = '';
    term.write(`${path_to_string(caminho) || ""}$ `);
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

term.open(document.getElementById('terminal'));
term.writeln('Terminal pronto! Digite "help" ou "clear".');
term.write(`${path_to_string(caminho) || ""}$ `);

//back end
const comandos={help:{
  descricao:"mostra os comandos e a descrição deles",
  argumentos:"comando",
  executar:function(args){
    if(args.length==0){
      term.writeln("comando  |  argumentos  |  descrição")
      for(const i in comandos){
        let comando=comandos[i]
        term.writeln(i+"    "+comando.argumentos+"    "+comando.descricao)
      }
    }else if(args.length==1){
      let comando=comandos[args[0]]
      if(comando){
        term.writeln(args[0])
        term.writeln("")
        term.writeln(comando.argumentos)
        term.writeln("")
        term.writeln(comando.descricao)
      }else if(args[0]=='gatofogo'){
        term.writeln("cada um com seus problemas, sou apenas um dev")
      }else if(args[0]=='bife'){
        term.writeln("aqui quem fala é o tal do bife do canal tal do bife")
      }else if(args[0]=='mey'){
        term.writeln("semen")
      }else if(args[0]=='gatos'){
        if(rng(0,1)<=0.333){
          term.writeln("sabia que gatos tem um orgam chamado: 'orgam de jacobson'?")
        }else if(rng(0,1)<=0.333){
          term.writeln("sabia que gatos tem algo chamado bolsa primordial?")
        }else{
          term.writeln("quer mais curiosidades sobre gatos? dê 'help gatos'!(só tem dois no momento)")
        }
      }else{
        term.writeln("comando não encontrado")
      }
    }else{
      term.writeln("muitos argumentos, dê 'help'")
    }
    term.writeln("")
  }
},
clear:{
  descricao:"limpa a tela",
  argumentos:"nenhum",
  executar:function(args){
    term.clear()
  }
},
echo:{
  descricao:"repete o texto depois do comando",
  argumentos:"texto",
  executar:function(args){
    let string=""
    for(let i of args){
      string=string+i+" "
    }
    term.writeln(string)
  }
},
cd:{
  descricao:"move entre pastas",
  argumentos:"caminho",
  executar:function(args){
    if(args.length==1){
      if(args[0]=='..'){caminho.pop(); return}
      let folder_path=get_path(args[0],caminho)
      let folder1=resolvePath(caminho)
      if(folder_path.length<=0 || !folder1)return
      let folder=resolvePath(folder_path,folder1)
      if(folder)caminho=[...caminho,...folder_path]
    }else{
      term.writeln("numero de argumentos incorreto, dê 'help'")
    }
    term.writeln("")
  }
},
mkdir:{
  descricao:"cria uma pasta",
  argumentos:"nome",
  executar:function(args){
    if(args.length==1){
      let folder=resolvePath(caminho)
      if(!folder)return
      let folder2=folder.add(new Folder(args[0]))
      if (!folder2)return
      term.writeln("criado com sucesso")
    }else{
      term.writeln("numero de argumentos incorreto, dê 'help'")
    }
    term.writeln("")
  }
},
mkfile:{
  descricao:"cria um arquivo",
  argumentos:"nome com extenção",
  executar:function(args){
    if(args.length!=1){
      term.writeln("numero de argumentos incorreto, dê 'help'")
      return
    }
    let folder=resolvePath(caminho)
    if(!folder)return
    let file=folder.add(new File(args[0]))
    if (!file)return
    term.writeln("criado com sucesso")
    term.writeln("")
  }
},
rem:{ //não está bugado, eu do passado está mentindo
  descricao:"remove um item",
  argumentos:"nome",
  executar:function(args){
    if(args.length!=1){
      term.writeln("numero de argumentos incorreto, dê 'help'")
      return
    }
    let folder=resolvePath(caminho)
    if(!folder)return
    let path=get_path(args[0])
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
    term.writeln("")
  }
},
ls:{
  descricao:"lista os arquivos do diretorio atual",
  argumentos:"nenhum",
  executar:function(args){
    if(args.length==0){
      let folder1=resolvePath(caminho)
      term.writeln("nome  |  tipo")
      for(let i in folder1.content){
        if(folder1.content[i] instanceof Folder)term.writeln(folder1.content[i].name+"  pasta");else term.writeln(folder1.content[i].name+"  arquivo")
      }
      term.writeln("")
    }else if(args.length==1){
      let folder1=resolvePath(caminho)
      if(!folder1)return //entenda, não é por mal, mas quero usar antes de ser usavel a nivel de corporação
      let folder2=resolvePath(get_path(args[0]),folder1)
      if(!folder2)return
      term.writeln("nome  |  tipo")
      for(let i in folder2.content){
        if(folder2.content[i] instanceof Folder)term.writeln(folder2.content[i].name+"  pasta");else term.writeln(folder2.content[i].name+"  arquivo")
      } //sim, eu sei q n segui boas praticas
      term.writeln("")
    }else{
      term.writeln("numero de argumentos incorreto, dê 'help'")
    }
    term.writeln("")
  }
},
cat:{
  descricao:"imprime a descrição de um arquivo",
  argumentos:"caminho",
  executar:function(args){
    if(args.length!=1){term.writeln("numero de argumentos incorreto, dê 'help'"); return}
    let folder1=resolvePath(caminho)
    if(!folder1)return
    let file1=resolvePath(get_path(args[0]),folder1)
    if(!file1){
      term.writeln("")
      term.writeln("arquivo não existente")
      term.writeln("")
      return
    }
    term.writeln(file1.content)
    term.writeln("")
  }
},
open:{
  descricao:"abre o arquivo no editor",
  argumentos:"caminho",
  executar:function(args){
    if(args.length!=1){term.writeln("numero de argumentos incorreto, dê 'help'"); return}
    let folder1=resolvePath(caminho)
    if(!folder1)return
    let path=get_path(args[0])
    let file1=resolvePath(path,folder1)
    if(!file1){
      term.writeln("")
      term.writeln("arquivo não existente")
      term.writeln("")
      return
    }
    open_file(caminho,path)
    term.writeln("aberto no editor")
    term.writeln("")
  }
},
ambient:{
  descricao:"cria, roda e deleta ambientes",
  argumentos:"ação, nome, arquivo",
  executar:function(args){
    if(args.length<1){
      term.writeln("não há nenhum argumento")
      return
    }
    switch(args[0]){
      case 'create':
        
      break
      case 'run':

      break
      case '':

      break
      default:

      break
    }
  }
}
}
const variaveis={}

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
  if(args.length>=1){
    if(comandos[args[0]]){
      comandos[args[0]].executar(args.slice(1))
    }else{
      term.writeln("comanddo não encontrado, digite 'help'")
    }
  }
}
