//front
term = new Terminal({
  cursorBlink: true,
  theme: { background: '#1e1e1e' }
});

// semi
let caminho=[]
let linhaAtual = ''
let emExecucao=""
let botoesPrecionados=[]

term.onData((tecla) => {
  if(emExecucao==""){
    if (tecla === '\r') { // Enter
      term.writeln('');
      if(linhaAtual.trim().split(" ").length>=1)emExecucao=linhaAtual.trim().split(" ")[0]
      executarComando(linhaAtual.trim());
    } else if (tecla === '\u007F') { // Backspace
      if (linhaAtual.length > 0) {
        linhaAtual = linhaAtual.slice(0, -1);
        term.write('\b \b'); // Apaga visualmente no terminal
      }
    } else {
      linhaAtual += tecla;
      term.write(tecla); // Mostra o que foi digitado
    }
  }else{
    if(tecla=='\u0018'){
      //para a execução, algums n precisam pq são quase instantaneos
      stop_command()
    }else botoesPrecionados.push(tecla)
  }
});

function stop_command(){
      if(comandos[emExecucao].stop)comandos[emExecucao].stop()
      emExecucao=""
      botoesPrecionados=[]  
      linhaAtual = '';
      term.write(`${path_to_string(caminho) || ""}$ `);
}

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
    stop_command()
  }
},
clear:{
  descricao:"limpa a tela",
  argumentos:"nenhum",
  executar:function(args){
    term.clear()
    stop_command()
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
    stop_command()
  }
},
cd:{
  descricao:"move entre pastas",
  argumentos:"caminho",
  executar:function(args){
    if(args.length==1){
      if(args[0]=='..'){caminho.pop(); stop_command(); return}
      let folder_path=get_path(args[0],caminho)
      let folder1=resolvePath(caminho)
      if(folder_path.length<=0 || !folder1){
        stop_command()
        return
      }
      let folder=resolvePath(folder_path,folder1)
      if(folder)caminho=[...caminho,...folder_path]
    }else{
      term.writeln("numero de argumentos incorreto, dê 'help'")
    }
    term.writeln("")
    stop_command()
  }
},
mkdir:{
  descricao:"cria uma pasta",
  argumentos:"nome",
  executar:function(args){
    if(args.length==1){
      let folder=resolvePath(caminho)
      if(!folder){
        stop_command()
        return
      }
      let folder2=folder.add(new Folder(args[0]))
      if (!folder2){
        stop_command()
        return
      }
      term.writeln("criado com sucesso")
    }else{
      term.writeln("numero de argumentos incorreto, dê 'help'")
    }
    term.writeln("")
    stop_command()
  }
},
mkfile:{
  descricao:"cria um arquivo",
  argumentos:"nome com extenção",
  executar:function(args){
    if(args.length!=1){
      term.writeln("numero de argumentos incorreto, dê 'help'")
      stop_command()
      return
    }
    let folder=resolvePath(caminho)
    if(!folder){
        stop_command()
        return
      }
    let file=folder.add(new File(args[0]))
    if (!file){
        stop_command()
        return
      }
    term.writeln("criado com sucesso")
    term.writeln("")
    stop_command()
  }
},
rem:{ //não está bugado, eu do passado está mentindo
  descricao:"remove um item",
  argumentos:"nome",
  executar:function(args){
    if(args.length!=1){
      term.writeln("numero de argumentos incorreto, dê 'help'")
      stop_command()
      return
    }
    let folder=resolvePath(caminho)
    if(!folder){
        stop_command()
        return
      }
    let path=get_path(args[0])
    let last=path.pop()
    if(path.length > 0){
      let folder2=resolvePath(path,folder)
      if(!folder2){
        term.writeln("o caminho não existe") //aqui está bugado, marcando para depois
        stop_command()
        return
      }
      folder2.remove(last)
    }else{
      folder.remove(last)
    }
    term.writeln("")
    stop_command()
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
      if(!folder1){
        stop_command()
        return
      } //entenda, não é por mal, mas quero usar antes de ser usavel a nivel de corporação
      let folder2=resolvePath(get_path(args[0]),folder1)
      if(!folder2){
        stop_command()
        return
      }
      term.writeln("nome  |  tipo")
      for(let i in folder2.content){
        if(folder2.content[i] instanceof Folder)term.writeln(folder2.content[i].name+"  pasta");else term.writeln(folder2.content[i].name+"  arquivo")
      } //sim, eu sei q n segui boas praticas
      term.writeln("")
    }else{
      term.writeln("numero de argumentos incorreto, dê 'help'")
    }
    term.writeln("")
    stop_command()
  }
},
cat:{
  descricao:"imprime a descrição de um arquivo",
  argumentos:"caminho",
  executar:function(args){
    if(args.length!=1){term.writeln("numero de argumentos incorreto, dê 'help'"); stop_command(); return}
    let folder1=resolvePath(caminho)
    if(!folder1){
        stop_command()
        return
      }
    let file1=resolvePath(get_path(args[0]),folder1)
    if(!file1){
      term.writeln("")
      term.writeln("arquivo não existente")
      term.writeln("")
      stop_command()
      return
    }
    term.writeln(file1.content)
    term.writeln("")
    stop_command()
  }
},
open:{
  descricao:"abre o arquivo no editor",
  argumentos:"caminho",
  executar:function(args){
    if(args.length!=1){term.writeln("numero de argumentos incorreto, dê 'help'"); stop_command(); return}
    let folder1=resolvePath(caminho)
    if(!folder1){stop_command(); return}
    let path=get_path(args[0])
    let file1=resolvePath(path,folder1)
    if(!file1){
      term.writeln("")
      term.writeln("arquivo não existente")
      term.writeln("")
      stop_command()
      return
    }
    open_file(caminho,path)
    term.writeln("aberto no editor")
    term.writeln("")
    stop_command()
  }
},
ambient:{ //deixar quieto por enquanto
  descricao:"cria, roda e deleta ambientes",
  argumentos:"ação, nome, arquivo",
  executar:function(args){
    if(args.length<2){
      term.writeln("há poucos argumentos, minimo: 2")
      stop_command()
      return
    }
    switch(args[0]){
      case 'create':
        if(args.length<3){
          term.writeln("linguagems suportadas em ambientes: html")
          stop_command()
          return
        }
        if(ambientes[args[1]]){
          term.writeln("já existe um ambiente com este nome, por favor, escolha outro ou delte o atual")
          stop_command()
          return
        }
        if(!linguagems_para_ambientes[args[2]]){
          term.writeln("a linguagem escolhida não é suportada no ambiente neste momento")
          stop_command()
          return
        }
        ambientes[args[1]]=new Ambient(args[2])
        term.writeln("ambiente criado e carregado")
        stop_command()
      break
      case 'run':
        if(args.length<3){
          term.writeln("arquivo não especificado, estrutura esperada: ambient run {nome} {arquivo}")
          stop_command()
          return
        }
        if(!ambientes[args[1]]){
          term.writeln("um ambiente com este nome não existe")
          stop_command()
          return
        }
        ambientes[args[1]].addListener("stop",()=>{
          if(ambiente_atual)comandos.ambient.stop()
        })
        let file=resolvePath(get_path(args[2]),resolvePath(caminho))
        if(!file){
          term.writeln("o arquivo não existe")
          stop_command()
          return
        }
        ambientes[args[1]].run(file)
        ambiente_atual=args[1]
      break
      case 'ls':
        term.writeln("nome  |  linguagem")
        for(let i in ambientes){
          term.writeln(i+"     "+ambientes[i].linguagem)
        }
        stop_command()
      break
      default:
        term.writeln("argumento inesperado: "+args[0])
        stop_command()
      break
    }
  },
  stop:function(){
    if(ambiente_atual){
      if(ambientes[ambiente_atual].running)ambientes[ambiente_atual].stop()
      ambiente_atual=""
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
      stop_command()
    }
  }
}
