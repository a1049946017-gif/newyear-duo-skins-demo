const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const KEY='newyear-duo-v1'; let state={h:false,k:false,bundle:false,phase:'live',pending:null};
try{Object.assign(state,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch{}
const names={h:'黑哨新春皮肤',k:'骑士新春皮肤',b:'双华同藏礼'},prices={h:68,k:68,b:108};
let selected=null,busy=false,toastTimer;
function save(){localStorage.setItem(KEY,JSON.stringify(state))}
function eligible(id){return state.phase==='live'&&!state.pending&&(id==='b'?!state.h&&!state.k:!state[id])}
function render(){for(const id of ['h','k']){$(`[data-buy="${id}"]`).hidden=!eligible(id);$(`#wear-${id}`).hidden=!state[id]}
 $('[data-buy="b"]').hidden=!eligible('b');const both=state.h&&state.k;$('#sold').hidden=!both;$('#bundle').classList.toggle('complete',both);const note=$('#bundle-note');note.hidden=both||eligible('b');note.textContent=state.pending?'支付成功，皮肤到账中…':state.phase==='before'?'活动尚未开始':state.phase==='ended'?'本次特惠已结束':(state.h||state.k)?'已拥有其中一款\n不可再打包购买':'';
 $('#state').value=both?(state.bundle?'bundle':'both'):state.h?'h':state.k?'k':'none';$('#phase').value=state.phase;$('#deliver').hidden=!state.pending;$('#demo-status').textContent=state.pending?'到账延迟期间，全部购买入口暂时隐藏。':'演示状态保存在当前浏览器，可重置。';save()}
function toast(t){clearTimeout(toastTimer);$('#toast').textContent=t;$('#toast').style.display='block';toastTimer=setTimeout(()=>$('#toast').style.display='none',3500)}
function modal(html,preview=false){$('#modal').classList.toggle('preview',preview);$('#modal-body').innerHTML=html;if(!$('#modal').open)$('#modal').showModal()}
function close(){if(!busy)$('#modal').close()}
function openPurchase(id){if(!eligible(id)){render();toast('商品状态已更新，请重新选择');return}selected=id;modal(`<h2>确认购买</h2><p>${names[id]}</p><strong class="price">¥${prices[id]}</strong><p>${id==='b'?'购买后将同时获得黑哨、骑士两款新春皮肤。':'购买后将获得此皮肤，且无法再以 ¥108 打包购买；另一款仍可 ¥68 单独购买。'}</p><p>每款皮肤永久拥有，每账号限购一次。</p><div class="confirm-actions"><button id="cancel-pay">暂不购买</button><button class="primary" id="confirm-pay">模拟支付 ¥${prices[id]}</button></div><p style="font-size:12px;color:#94795b">此为可操作原型，不产生真实扣款。</p>`);$('#cancel-pay').onclick=close;$('#confirm-pay').onclick=pay}
function grant(id){if(id==='b'){state.h=true;state.k=true;state.bundle=true}else state[id]=true;state.pending=null;render()}
async function pay(){if(busy)return;if(!eligible(selected)){$('#modal').close();render();toast('商品状态已更新，本次未扣款');return}busy=true;const id=selected,btn=$('#confirm-pay');btn.disabled=true;btn.textContent='正在处理…';await new Promise(r=>setTimeout(r,500));const result=$('#pay-result').value;busy=false;$('#modal').close();if(result==='cancel'){toast('已取消支付，未扣款');return}if(result==='fail'){toast('网络异常，支付未完成，请重试');return}if(!eligible(id)){toast('商品状态已更新，本次未扣款');return}if(result==='pending'){state.pending=id;render();toast('支付成功，皮肤正在发放，请勿重复购买');return}grant(id);toast(id==='b'?'购买成功！两款新春皮肤均已获得':`${names[id]}已获得`)}
$$('[data-buy]').forEach(b=>b.onclick=()=>openPurchase(b.dataset.buy));
$$('[data-preview]').forEach(b=>b.onclick=()=>{const id=b.dataset.preview;modal(`<img src="assets/${id==='h'?'heishao':'knight'}.jpg" alt="${names[id]}完整展示"><div class="preview-caption">${names[id]} · 美术效果预览</div>`,true)});
$('#close').onclick=close;$('#modal').addEventListener('click',e=>{if(e.target===$('#modal'))close()});$('#modal').addEventListener('cancel',e=>{if(busy)e.preventDefault()});
$('#rules').onclick=()=>modal('<h2>活动规则</h2><p>1. 活动期间，黑哨、骑士新春皮肤原价各 ¥98，限时特惠各 ¥68。</p><p>2. 两款打包价 ¥108，原价合计 ¥196，比特惠单买合计 ¥136 再省 ¥28。</p><p>3. 两款均未拥有时方可打包。购买或已拥有任意一款后，打包购买按钮隐藏；可继续按 ¥68 购买另一款，不支持补差价升级。</p><p>4. 两款均获得后展示“已售罄”，三个购买按钮全部隐藏。</p><p>5. 活动结束后恢复原价商城售卖。本原型日期暂按 2027年2月6日05:00—2月8日05:00（北京时间），起点含、终点不含；正式时间待确认。</p>');
function tab(name){$$('[data-tab]').forEach(b=>b.classList.toggle('active',b.dataset.tab===name));$('#shop').hidden=name!=='岁华新至';$('#placeholder').hidden=name==='岁华新至';$('#tab-title').textContent=name}
$$('[data-tab]').forEach(b=>b.onclick=()=>tab(b.dataset.tab));$('#return-shop').onclick=()=>tab('岁华新至');$('#home').onclick=()=>tab('岁华新至');$('#back').onclick=()=>{if($('#modal').open){close();return}tab('启程');toast('已返回活动入口（演示）')};
$('#state').onchange=e=>{const v=e.target.value;Object.assign(state,{h:['h','both','bundle'].includes(v),k:['k','both','bundle'].includes(v),bundle:v==='bundle',pending:null});render()};$('#phase').onchange=e=>{state.phase=e.target.value;render()};$('#reset').onclick=()=>{state={h:false,k:false,bundle:false,phase:'live',pending:null};$('#pay-result').value='success';render();tab('岁华新至');toast('已重置演示')};$('#deliver').onclick=()=>{if(state.pending){grant(state.pending);toast('发放完成，皮肤已获得')}};
window.addEventListener('storage',e=>{if(e.key===KEY){try{Object.assign(state,JSON.parse(e.newValue||'{}'));render()}catch{}}});
function resize(){const scale=Math.min(innerWidth/1600,innerHeight/900);$('#scene').style.transform=`scale(${scale})`;$('#viewport').style.width=1600*scale+'px';$('#viewport').style.height=900*scale+'px';$('#viewport').style.marginTop=Math.max(0,(innerHeight-900*scale)/2)+'px'}window.addEventListener('resize',resize);resize();render();


