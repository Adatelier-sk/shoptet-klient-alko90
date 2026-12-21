(function(){
var css='.ntcb-arrow{display:none}'+
'@media (max-width:767px){'+
'div.row.banners-row > div.col-sm-4{margin-top:20px}'+
'.ntcb-wrap{position:relative;width:100%}'+
'.ntcb-wrap .next-to-carousel-banners{display:flex!important;flex-direction:row!important;flex-wrap:nowrap!important;grid-template-columns:none!important;width:100%!important;gap:0!important;margin:0!important;padding:0!important;overflow-x:auto!important;overflow-y:hidden!important;scroll-snap-type:x mandatory;scroll-behavior:smooth;-webkit-overflow-scrolling:touch;scrollbar-width:none}'+
'.ntcb-wrap .next-to-carousel-banners::-webkit-scrollbar{display:none}'+
'.ntcb-wrap .next-to-carousel-banners .banner-wrapper{flex:0 0 100%!important;width:100%!important;min-width:100%!important;max-width:100%!important;margin:0!important;padding:0!important;scroll-snap-align:start;scroll-snap-stop:always}'+
'.ntcb-wrap .banner-wrapper a,.ntcb-wrap .banner-wrapper img{display:block;width:100%!important;max-width:100%!important;height:auto}'+
'.ntcb-wrap .ntcb-arrow{display:flex;position:absolute;top:50%;transform:translateY(-50%);z-index:5;width:40px;height:40px;padding:0;border:0;border-radius:50%;background:rgba(255,255,255,.9);color:#000;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,.25)}'+
'.ntcb-prev{left:10px}'+
'.ntcb-next{right:10px}'+
'.ntcb-arrow svg{width:18px;height:18px}'+
'}';

function addStyle(){
if(document.getElementById('ntcb-style'))return;
var s=document.createElement('style');
s.id='ntcb-style';
s.textContent=css;
document.head.appendChild(s);
}

function init(){
addStyle();
document.querySelectorAll('.next-to-carousel-banners').forEach(function(track){
if(track.parentNode.classList.contains('ntcb-wrap'))return;
if(track.querySelectorAll('.banner-wrapper').length<2)return;
var wrap=document.createElement('div');
wrap.className='ntcb-wrap';
track.parentNode.insertBefore(wrap,track);
wrap.appendChild(track);
var prev=document.createElement('button');
var next=document.createElement('button');
prev.type=next.type='button';
prev.className='ntcb-arrow ntcb-prev';
next.className='ntcb-arrow ntcb-next';
prev.setAttribute('aria-label','Predchádzajúci banner');
next.setAttribute('aria-label','Ďalší banner');
prev.innerHTML='<svg viewBox="0 0 24 24"><path d="M15 4l-8 8 8 8" fill="none" stroke="currentColor" stroke-width="2.5"/></svg>';
next.innerHTML='<svg viewBox="0 0 24 24"><path d="M9 4l8 8-8 8" fill="none" stroke="currentColor" stroke-width="2.5"/></svg>';
wrap.appendChild(prev);
wrap.appendChild(next);
function go(n){
var count=track.querySelectorAll('.banner-wrapper').length;
var i=(n+count)%count;
track.scrollTo({left:i*track.clientWidth,behavior:'smooth'});
}
function current(){
return Math.round(track.scrollLeft/track.clientWidth);
}
prev.addEventListener('click',function(){go(current()-1)});
next.addEventListener('click',function(){go(current()+1)});
});
}

if(document.readyState==='loading'){
document.addEventListener('DOMContentLoaded',init);
}else{
init();
}
})();
