const Model = (()=>{
const empty=()=>({clientes:[],barbeiros:[],servicos:[],agenda:[]});
const id=()=>Date.now().toString(36)+Math.random().toString(36).slice(2);
function cadastro(db,t,v,old){if(!v.nome.trim())throw Error('Informe o nome.');if(t==='servicos'&&(!Number.isFinite(+v.preco)||+v.preco<0||!Number.isInteger(+v.duracao)||+v.duracao<15||+v.duracao>720))throw Error('Preço ou duração inválidos.');const item={...v,id:old||id()};if(old){const i=db[t].findIndex(x=>x.id===old);if(i<0)throw Error('Cadastro inexistente.');db[t][i]=item;}else db[t].push(item);return item;}
function livre(db,b,data,hora,duracao,old){const start=Date.parse(data+'T'+hora);const end=start+duracao*60000;if(!Number.isFinite(start)||!Number.isFinite(end))return false;return !db.agenda.some(a=>a.id!==old&&a.barbeiro===b&&a.status!=='Cancelado'&&start<Date.parse(a.data+'T'+a.hora)+a.duracao*60000&&end>Date.parse(a.data+'T'+a.hora));}
function agendar(db,v,old){const s=db.servicos.find(x=>x.id===v.servico);if(!s||!db.clientes.some(x=>x.id===v.cliente)||!db.barbeiros.some(x=>x.id===v.barbeiro))throw Error('Selecione os cadastros.');const prev=db.agenda.find(x=>x.id===old);if(prev&&['Concluído','Cancelado'].includes(prev.status))throw Error('Atendimento encerrado.');if(!livre(db,v.barbeiro,v.data,v.hora,+s.duracao,old))throw Error('Horário indisponível.');const a={...v,id:old||id(),duracao:+s.duracao,preco:+s.preco,status:prev?.status||'Agendado',pago:false};if(prev)db.agenda[db.agenda.indexOf(prev)]=a;else db.agenda.push(a);return a;}
function status(db,i,s){const a=db.agenda.find(x=>x.id===i);if(!a||['Cancelado','Concluído'].includes(a.status)||!['Confirmado','Cancelado','Concluído'].includes(s))throw Error('Alteração inválida.');a.status=s;}
function pagar(db,i){const a=db.agenda.find(x=>x.id===i);if(!a||a.status!=='Concluído')throw Error('Conclua o atendimento primeiro.');a.pago=true;}
function total(db){return db.agenda.filter(a=>a.pago&&a.status==='Concluído').reduce((s,a)=>s+a.preco,0);}
return {empty,cadastro,livre,agendar,status,pagar,total};})();
if(typeof module!=='undefined')module.exports=Model;
