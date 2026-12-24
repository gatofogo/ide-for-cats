//back end
function bytesToBase64(bytes) {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToBytes(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

class File {
    //posso usar nil como se fosse null, coloquei uma constant em outro script
  constructor(name, content = "", mimeType = "application/octet-stream", isBase64 = false, parent=null) {//maltida mania de coloca nil que veio do luau
    this.name = name
    this.mimeType = mimeType
    this.content = content // stored as a string (text or Base64)
    this.isBase64 = isBase64
    this.parent=parent
    this.listeners={}
  }

  execute_listeners(path,file){
    for(const i in this.listeners){
        this.listeners[i](path,file)
    }
    if(this.parent){
        this.parent.execute_listeners([this.name,...path],file)
    }
  }

  addListener(name,the_function){
    if(!this.listeners[name])this.listeners[name]=the_function;else return false;
    return true
  }

  write(content,isBase64){
    if(isBase64){
        this.content = bytesToBase64(content);
    }else{
        this.content=content
    }
    this.isBase64=Boolean(isBase64)
    this.execute_listeners([],this)
  }

  setBytes(bytes) {
    this.content = bytesToBase64(bytes);
    return this.content;
  }

  getBytes() {
    if(this.isBase64){
      return base64ToBytes(this.content)
    }
    return this.textToBytes(this.content)
  }

  toBlob() {
    return new Blob([this.getBytes()], { type: this.mimeType });
  }

  toObjectURL() {
    return URL.createObjectURL(this.toBlob());
  }

  textToBytes(text) {
    return new TextEncoder().encode(String(text ?? ""));
  }

  base64ToBytes(base64) {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  }
}

class Folder {
  constructor (name,content=[],parent=null) {
    this.name=name
    this.content=content
    this.parent=parent
    this.listeners={}
  }
  execute_listeners(path,file){
    for(const i in this.listeners){
        this.listeners[i](path,file)
    }
    if(this.parent){
        this.parent.execute_listeners([this.name,...path],file)
    }
  }

  addListener(name,the_function){
    if(!this.listeners[name])this.listeners[name]=the_function;else return false;
    return true
  }
  remListener(name){
    if(this.listeners[name]){
      this.listeners[name]=null
    }
  }
  getItem(Name){
    return this.content.find(item => item.name === Name);
  }
  add(item) {
    const existing = this.getItem(item.name);
    if (!existing) this.content.push(item);
    item.parent=this
    this.execute_listeners([],this)
    return item;
  }
  rename(name){
    this.name=name
    this.execute_listeners([],this)
  }
  remove(itemName){
    for(const i in this.content){
        if(this.content[i].name==itemName){
          this.content.splice(i,1)
          break
        }
    }
    this.execute_listeners([],null)
  }
}

function resolvePath(pathArray, currentFolder = root) {
  let current = currentFolder;
  for (const part of pathArray) {
    if (!part || part === ".") continue;
    if (!(current instanceof Folder)) return null;
    current = current.getItem(part);
    if (!current) return null;
  }
  return current;
}

function get_parent_path(item){
  let path=[]
  let atual=item
  while(atual.parent!=null){
    path=[atual.name,...path]
    atual=atual.parent
  }
  path=[atual.name,...path]
  return path
}

function get_links(item, path=""){//return an: {path:link} object
  if(item instanceof File){
    let obj_temp={}
    obj_temp[path+"/"+item.name]=item.toObjectURL()
    return obj_temp
  }else if(item instanceof Folder){
    let paths={}
    for(let i of item.content){
      paths={...paths,...get_links(i,path+"/"+item.name)}
    }
    return paths
  }
}

function normalizePath(originalPath){
  if(typeof originalPath!=="string")return originalPath
  if(originalPath.startsWith("blob:") || originalPath.startsWith("data:") || originalPath.startsWith("http://") || originalPath.startsWith("https://"))
    return originalPath

  let limpo=originalPath.split("?")[0].split("#")[0]
  limpo=limpo.replace(/.\//,"")
  if(!limpo.startsWith("/"))limpo="/"+limpo
  const parts=[]
  for(const part of limpo.split("/")){
    if(!part || part===".")continue
    if (part==="..") parts.pop()
    else parts.push(part)
  }
  return "/"+parts.join("/")
}

const root=new Folder("root")
root.add(new File("main.js",`console.log("hello world")`))

function get_path(string){
  let path=string.split(/[\\/]/)
  if(path[0]==='')path=path.slice(1)
  for(let i in path){
    if(i===(path.length-1).toString())path[i]=path[i];else path[i]=path[i] 
  }
  if(path[path.length-1]==='')path=path.slice(0,path.length-1)
  return path
}
function path_to_string(path){
  let string=""
  for(const i in path){
    string=string+path[i]
    if(i<path.length-1){
      string=string+"/"
    }
  }
  return string
}


//front end
const thediv=document.getElementById("explorador")

let bglglgl=0
function clear_divs(){
    let loop=true
    let bgasd=1
    while(loop){
        const div=document.getElementById("item"+bgasd)
        if(div){
            div.remove()
        }else loop=false
        bgasd+=1
    }
}
function create_divs(level,file,path){
    const divv=document.createElement("div")
    divv.classList=["item"]

    divv.id="item"+bglglgl
    const button_primario=document.createElement("button") //isso parece uma bagunça, provalvelmente é, vou deixar funções depois para deixar bonitinho e escalavel depois
    button_primario.className="botaoprincipal"
    const deletar=document.createElement("button")
    deletar.className="botaosecundario"
    let criar_pasta=null
    let criar_arquivo=null
    deletar.textContent="🗑️"
    deletar.onclick=(e)=>{
      let myItemParent=resolvePath(path.slice(0,path.length-1))
      myItemParent.remove(path[path.length-1])
    }
    button_primario.textContent="| ".repeat(level-1)//sempre tem 1(root)
    if(file instanceof Folder){
        button_primario.textContent+=divv.textContent+"- "
        criar_pasta=document.createElement("button")
        criar_pasta.className="botaosecundario"
        criar_pasta.textContent="📂"
        criar_pasta.onclick=(e)=>{
          let myItem=resolvePath(path)
          const nome=prompt("qual sera o nome da pasta?")
          if(nome!==null && nome.trim()!==""){
            myItem.add(new Folder(nome,[],myItem))
          }
        }
        criar_arquivo=document.createElement("button")
        criar_arquivo.className="botaosecundario"
        criar_arquivo.textContent="📄"
        criar_arquivo.onclick=(e)=>{
          let myItem=resolvePath(path)
          const nome=prompt("qual sera o nome do arquivo?")
          if(nome!==null && nome.trim()!==""){
            myItem.add(new File(nome,"","application/octet-stream",false,myItem))
          }
        }
    }else{
      button_primario.onclick=(e)=>{
        open_file(path)
      }
    }
    button_primario.textContent+=divv.textContent+file.name

    

    divv.appendChild(button_primario)
    if(criar_arquivo){divv.appendChild(criar_arquivo)}
    if(criar_pasta){divv.appendChild(criar_pasta)}
    divv.appendChild(deletar)
    thediv.appendChild(divv)
}

function letsmoveon(level,file,path){
    bglglgl+=1
    if(file instanceof Folder){
        create_divs(level,file,path)
        let helperList=[]
        for(const i of file.content){
            if(i instanceof File){
                helperList.push(i)
            }else{
                letsmoveon(level+1,i,[...path,i.name])
            }
        }
        for(const i of helperList){
            letsmoveon(level+1,i,[...path,i.name])
        }
    }else{
        create_divs(level,file,path)
    }
}
function newRootFile(){
  const nome=prompt("qual sera o nome do arquivo?")
  if(nome!==null && nome.trim()!==""){
    root.add(new File(nome,"","application/octet-stream",false,root))
  }
}
function newRootFolder(){
  const nome=prompt("qual sera o nome do arquivo?")
  if(nome!==null && nome.trim()!==""){
    root.add(new Folder(nome,[],root))
  }
}
function auxiliar_do_root(){
  let helperList=[]
  for(const i of root.content){
      if(i instanceof File){
          helperList.push(i)
      }else{
          letsmoveon(1,i,[i.name])
      }
  }
  for(const i of helperList){
      letsmoveon(1,i,[i.name])
  }
}
root.addListener("explorador",(path, file) => {
    clear_divs()
    bglglgl=0
    auxiliar_do_root()
})

auxiliar_do_root()
document.getElementById("rootTitle").textContent="root"