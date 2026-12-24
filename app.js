const $=id=>document.getElementById(id);
const defaults=()=>({pity5:0,pity4:0,guaranteed5:false,guaranteed4:false,total:0,count5:0,count4:0,featuredCount:0,history:[],featured5:'ピックアップ★5',featured4:['★4キャラA','★4キャラB','★4キャラC']});
let state=load();
function load(){try{return {...defaults(),...JSON.parse(localStorage.getItem('wish-sim-save')||'{}')}}catch{return defaults()}}
function persist(){localStorage.setItem('wish-sim-save',JSON.stringify(state));render()}
function chance5(p){if(p>=89)return 1;if(p<73)return .006;return Math.min(.006+(p-72)*.06,.996)}
function choose(a){return a[Math.floor(Math.random()*a.length)]}
function pull(){state.total++;state.pity5++;state.pity4++;
 let item,rarity,featured=false;
 if(Math.random()<chance5(state.pity5-1)){
  rarity=5;state.pity5=0;state.count5++;
  // 推定モデル：確定状態を優先し、通常時のPU率は55%の近似値
  featured=state.guaranteed5||Math.random()<.55;
  item=featured?state.featured5:choose(['ディルック','ジン','モナ','刻晴','七七','ティナリ','ディシア']);
  state.guaranteed5=!featured;if(featured)state.featuredCount++;
 }else if(state.pity4>=10||Math.random()<.051){
  rarity=4;state.pity4=0;state.count4++;
  featured=state.guaranteed4||Math.random()<.5;
  item=featured?choose(state.featured4):choose(['ベネット','行秋','香菱','スクロース','フィッシュル','祭礼の剣','西風猟弓','昭心']);
  state.guaranteed4=!featured;
 }else{rarity=3;item=choose(['★3武器：弾弓','★3武器：龍殺しの英傑譚','★3武器：黎明の神剣','★3武器：魔導緒論','★3武器：黒纓槍']);}
 const r={rarity,item,featured,n:state.total};state.history.unshift(r);if(state.history.length>500)state.history.length=500;return r;
}
function draw(n){let results=[];for(let i=0;i<n;i++)results.push(pull());persist();$('last').innerHTML=results.map(x=>`<div class="rarity${x.rarity}">★${x.rarity}　${escapeHtml(x.item)}${x.featured?'　(PU)':''}</div>`).join('');}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function render(){ $('pity5').textContent=90-state.pity5;$('pity4').textContent=10-state.pity4;$('guarantee').textContent=state.guaranteed5?'次回PU確定':'通常';$('total').textContent=state.total;$('count5').textContent=state.count5;$('count4').textContent=state.count4;$('featuredCount').textContent=state.featuredCount;
 $('history').innerHTML=state.history.length?state.history.map(x=>`<li class="rarity${x.rarity}">#${x.n}　★${x.rarity}　${escapeHtml(x.item)}${x.featured?'（PU）':''}</li>`).join(''):'<li class="muted">まだ祈願履歴はありません。</li>';
 $('featured5').value=state.featured5;$('featured4').value=state.featured4.join(',');}
$('one').onclick=()=>draw(1);$('ten').onclick=()=>draw(10);
$('savePool').onclick=()=>{state.featured5=$('featured5').value.trim()||'ピックアップ★5';state.featured4=$('featured4').value.split(',').map(x=>x.trim()).filter(Boolean).slice(0,3);while(state.featured4.length<3)state.featured4.push('★4キャラ');persist();alert('排出設定を保存しました');};
$('reset').onclick=()=>{if(confirm('祈願数・天井・履歴をリセットしますか？')){const pool={featured5:state.featured5,featured4:state.featured4};state=defaults();Object.assign(state,pool);persist();$('last').textContent='祈願状態をリセットしました';}};
$('export').onclick=()=>{const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='wish-simulator-save.json';a.click();URL.revokeObjectURL(a.href)};
$('import').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const v=JSON.parse(await f.text());if(!Number.isInteger(v.pity5)||!Array.isArray(v.history))throw Error();state={...defaults(),...v};persist();alert('セーブを読み込みました');}catch{alert('このセーブファイルは読み込めませんでした')}e.target.value=''};
$('clearHistory').onclick=()=>{if(confirm('履歴だけを消去しますか？')){state.history=[];persist()}};
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));render();
