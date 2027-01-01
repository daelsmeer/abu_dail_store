// Start the customer assistant independently from the rest of the storefront script.
(function initCustomerChat(){
  const initialize = () => {
    const widget = document.querySelector('.chat-widget');
    const toggle = document.querySelector('#chatToggle');
    const panel = document.querySelector('#chatPanel');
    const close = document.querySelector('#chatClose');
    const form = document.querySelector('#chatForm');
    const input = document.querySelector('#chatInput');
    const messages = document.querySelector('#chatMessages');
    if (!widget || !toggle || !panel || !close || !form || !input || !messages) return;

    const addMessage = (value, kind) => {
      const item = document.createElement('p');
      item.className = kind === 'user' ? 'chat-user' : 'chat-bot';
      item.textContent = value;
      messages.append(item);
      messages.scrollTop = messages.scrollHeight;
    };
    const setOpen = open => {
      panel.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
      if (open) input.focus();
    };

    toggle.addEventListener('click', () => setOpen(panel.hidden));
    close.addEventListener('click', () => setOpen(false));
    form.addEventListener('submit', async event => {
      event.preventDefault();
      const message = String(input.value || '').trim().slice(0, 1200);
      if (!message) return;
      addMessage(message, 'user');
      input.value = '';
      const submit = form.querySelector('button[type="submit"]');
      if (submit) { submit.disabled = true; submit.textContent = '...'; }
      try {
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'تعذر إرسال الرسالة');
        addMessage(data.reply || 'وصلت رسالتك، شكراً لتواصلك.', 'bot');
      } catch {
        addMessage('تعذر الاتصال حالياً. يمكنك التواصل على 772008486 أو 770352055.', 'bot');
      } finally {
        if (submit) { submit.disabled = false; submit.textContent = 'إرسال'; }
        input.focus();
      }
    });
    widget.querySelectorAll('[data-chat-question]').forEach(button => {
      button.addEventListener('click', () => {
        input.value = button.dataset.chatQuestion || '';
        form.requestSubmit();
      });
    });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialize, { once: true });
  else initialize();
})();
const $=s=>document.querySelector(s);let products=[],cart=[];
const cats={mens:'ملابس رجالية',kids:'ملابس أولاد',shoes:'أحذية'};
const subcats={'shoes-girls':'أحذية بناتي','shoes-boys':'أحذية ولادي','shoes-youth':'أحذية شبابي','shoes-men-sandals':'صنادل رجالي','shoes-men-boots':'جزمات رجالي','shoes-men-booties':'بواتي رجالي','shoes-men':'أحذية رجالي','shoes-women-boots':'جزمات نسائي','shoes-women-sandals':'صنادل نسائي','shoes-women-booties':'بواتي نسائي','shoes-women':'أحذية نسائي','mens-pants':'بناطيل رجالي','mens-shirts':'شمزات رجالي','mens-undershirts':'فنائل رجالي','mens-maawiz':'معاوز رجالي','mens-shawls':'شيلان رجالي','mens-other':'ملابس رجالية أخرى','kids-pants':'بناطيل أولادي','kids-shirts':'قمصان أولادي','kids-undershirts':'فنائل أولادي','kids-maawiz':'معاوز أولادي','kids-shawls':'شيلان أولادي','kids-other':'ملابس أولادي أخرى'};
const subgroups={all:Object.keys(subcats),shoes:Object.keys(subcats).filter(k=>k.startsWith('shoes-')),clothing:Object.keys(subcats).filter(k=>k.startsWith('mens-')||k.startsWith('kids-'))};
function updateSubcategoryOptions(){const group=document.querySelector('.filters button.active')?.dataset.filter||'all',sel=$('#subcategoryFilter'),old=sel.value;sel.innerHTML='<option value="all">جميع التصنيفات</option>';for(const key of subgroups[group]){const op=document.createElement('option');op.value=key;op.textContent=subcats[key];sel.append(op)}sel.value=subgroups[group].includes(old)?old:'all'}
async function load(){try{const response=await fetch('/api/products');if(!response.ok)throw new Error('catalog unavailable');products=await response.json();render()}catch(e){$('#productGrid').textContent='تعذر تحميل المنتجات حالياً. تحقق من اتصال الإنترنت وحاول مجدداً.'}}
function money(v){return Number(v||0).toLocaleString('ar-YE')+' ر.ي'}
function validProductImage(value){return typeof value==='string'&&(value.startsWith('data:image/')||value.startsWith('https://')||value.startsWith('http://')||/^\/product-image\/\d+$/.test(value))}
function openImage(p){if(!validProductImage(p.image))return;const modal=$('#imageViewer'),img=$('#viewerImage');img.src=p.image;img.alt='صورة واضحة للمنتج: '+p.name;$('#viewerTitle').textContent=p.name;$('#viewerPrice').textContent=money(p.price);$('#viewerOldPrice').textContent=Number(p.oldPrice)>Number(p.price)?money(p.oldPrice):'';modal.classList.add('show');modal.setAttribute('aria-hidden','false');document.body.classList.add('viewer-open');$('#viewerClose').focus()}
function closeImage(){const modal=$('#imageViewer');modal.classList.remove('show');modal.setAttribute('aria-hidden','true');$('#viewerImage').removeAttribute('src');document.body.classList.remove('viewer-open')}
let productViewMode='grid';
try{productViewMode=localStorage.getItem('abuDailProductView')==='list'?'list':'grid'}catch{}
function setProductView(mode){productViewMode=mode==='list'?'list':'grid';const grid=$('#productGrid');if(grid)grid.classList.toggle('list-view',productViewMode==='list');document.querySelectorAll('.view-mode').forEach(button=>{const active=button.dataset.view===productViewMode;button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active))});try{localStorage.setItem('abuDailProductView',productViewMode)}catch{}}
document.querySelectorAll('.view-mode').forEach(button=>button.addEventListener('click',()=>setProductView(button.dataset.view)));
setProductView(productViewMode);
function render(){const f=document.querySelector('.filters button.active')?.dataset.filter||'all',sub=$('#subcategoryFilter').value,q=$('#search').value.trim().toLowerCase();$('#productGrid').innerHTML='';$('#productGrid').classList.toggle('list-view',productViewMode==='list');const list=products.filter(p=>(f==='all'||(f==='clothing'?(p.category==='mens'||p.category==='kids'):p.category===f))&&(sub==='all'||p.subcategory===sub)&&(`${p.name} ${p.description} ${subcats[p.subcategory]||''}`).toLowerCase().includes(q));$('#resultCount').textContent=list.length+' منتج';if(!list.length){$('#productGrid').textContent='لا توجد منتجات مطابقة.';return}for(const p of list){const el=document.createElement('article');el.className='product';const pic=document.createElement('div');pic.className='productpic';pic.textContent='AD';if(validProductImage(p.image)){const im=document.createElement('img');im.src=p.image;im.alt='عرض صورة '+p.name;im.loading='lazy';im.decoding='async';im.style='width:100%;height:100%;object-fit:cover';im.onerror=()=>{pic.classList.remove('zoomable');pic.removeAttribute('role');pic.removeAttribute('tabindex');pic.onclick=null;im.remove()};pic.textContent='';pic.append(im);pic.classList.add('zoomable');pic.tabIndex=0;pic.setAttribute('role','button');pic.setAttribute('aria-label','اضغط لعرض صورة '+p.name+' بالحجم الكامل');pic.onclick=()=>openImage(p);pic.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openImage(p)}};const hint=document.createElement('span');hint.className='zoom-hint';hint.textContent='اضغط لعرض الصورة كاملة';pic.append(hint)}const h=document.createElement('h3');h.textContent=p.name;const d=document.createElement('p');d.className='muted';d.textContent=(subcats[p.subcategory]||cats[p.category])+' · '+p.sizes;const pricebox=document.createElement('div');pricebox.className='price-line';const price=document.createElement('strong');price.className='price';price.textContent=money(p.price);pricebox.append(price);if(Number(p.oldPrice)>Number(p.price)){const old=document.createElement('del');old.className='old-price';old.textContent=money(p.oldPrice);pricebox.append(old);const discount=document.createElement('span');discount.className='discount-badge';discount.textContent='خصم '+Math.round((1-Number(p.price)/Number(p.oldPrice))*100)+'٪';el.append(discount)}const btn=document.createElement('button');btn.textContent='أضف للسلة';btn.onclick=()=>add(p.id);el.append(pic,h,d,pricebox,btn);$('#productGrid').append(el)}}
function add(id){const p=products.find(x=>x.id===id);let i=cart.find(x=>x.id===id);i?i.quantity++:cart.push({id,name:p.name,category:p.category,subcategory:p.subcategory,price:p.price,quantity:1});drawCart()}
function drawCart(){$('#cartCount').textContent=cart.reduce((a,b)=>a+b.quantity,0);$('#cartItems').innerHTML='';let total=0;cart.forEach(x=>{total+=x.price*x.quantity;const d=document.createElement('div');d.className='cartrow';d.textContent=`${x.name} × ${x.quantity} — ${(x.price*x.quantity).toLocaleString()} ر.ي` ;$('#cartItems').append(d)});$('#total').textContent='الإجمالي: '+total.toLocaleString()+' ر.ي'}
$('#search').oninput=render;
document.querySelectorAll('header nav [data-filter]').forEach(link=>link.addEventListener('click',()=>{const target=document.querySelector('.filters [data-filter="'+link.dataset.filter+'"]');if(target){document.querySelectorAll('.filters button').forEach(x=>x.classList.remove('active'));target.classList.add('active');updateSubcategoryOptions();render()}}));
$('#viewerClose').onclick=closeImage;$('#imageViewer').onclick=e=>{if(e.target===$('#imageViewer'))closeImage()};document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#imageViewer').classList.contains('show'))closeImage()});document.querySelectorAll('.filters [data-filter]').forEach(b=>b.onclick=()=>{document.querySelectorAll('.filters button').forEach(x=>x.classList.remove('active'));b.classList.add('active');updateSubcategoryOptions();render()});$('#subcategoryFilter').onchange=render;
$('#cartOpen').onclick=()=>$('#cart').classList.add('show');$('#cartClose').onclick=()=>$('#cart').classList.remove('show');
const paymentSelect=$('#checkout select[name="payment"]'),walletInfo=$('#walletPaymentInfo'),walletTitle=$('#walletPaymentTitle'),walletDescription=$('#walletPaymentDescription'),walletNumber=$('#walletPaymentNumber'),copyWallet=$('#copyWalletNumber');
const walletDetails={jeeb:{title:'الدفع عبر محفظة جيب',number:'931456'},floosak:{title:'الدفع عبر محفظة فلوسك',number:'515315'},other:{title:'التحويل عبر أي محفظة أخرى',number:'772008486'}};
function updatePaymentInfo(){const info=walletDetails[paymentSelect.value];if(!walletInfo)return;walletInfo.hidden=!info;if(info){walletTitle.textContent=info.title;walletDescription.textContent='حوّل قيمة الطلب إلى رقم المحفظة:';walletNumber.textContent=info.number;}}
paymentSelect.addEventListener('change',updatePaymentInfo);updatePaymentInfo();
copyWallet?.addEventListener('click',async()=>{const number=walletNumber.textContent;try{await navigator.clipboard.writeText(number);copyWallet.textContent='تم النسخ';setTimeout(()=>copyWallet.textContent='نسخ الرقم',1600)}catch{alert('رقم المحفظة: '+number)}});
let deliveryLocation=null;
const locationButton=$('#getDeliveryLocation'),locationStatus=$('#deliveryLocationStatus'),mapPreview=$('#deliveryMapPreview');
function locateDelivery(){return new Promise((resolve,reject)=>{
 if(!navigator.geolocation){reject(new Error('هذا المتصفح لا يدعم تحديد الموقع.'));return}
 if(!window.isSecureContext){reject(new Error('يلزم فتح المتجر عبر اتصال HTTPS لتحديد الموقع.'));return}
 locationStatus.textContent='جارٍ تحديد موقعك... وافق على إذن الموقع إذا ظهر.';
 navigator.geolocation.getCurrentPosition(pos=>{
  deliveryLocation={latitude:Number(pos.coords.latitude.toFixed(7)),longitude:Number(pos.coords.longitude.toFixed(7)),accuracy:Math.round(pos.coords.accuracy)};
  mapPreview.href='https://www.google.com/maps?q='+deliveryLocation.latitude+','+deliveryLocation.longitude;mapPreview.hidden=false;
  locationStatus.textContent='تم تحديد موقعك (الدقة التقريبية: '+deliveryLocation.accuracy+' متر).';resolve(deliveryLocation);
 },err=>{
  const msg=err.code===1?'إذن الموقع مرفوض. فعّل صلاحية الموقع للمتصفح من إعدادات الهاتف ثم حاول مجدداً.':err.code===2?'إشارة الموقع غير متاحة. فعّل GPS وخدمات الموقع وحاول قرب نافذة.':err.code===3?'استغرق تحديد الموقع وقتاً طويلاً. حاول مرة أخرى؛ ويمكنك إكمال الطلب بالعنوان المكتوب.':'تعذر تحديد الموقع. تحقق من إعدادات GPS وصلاحية المتصفح.';
  locationStatus.textContent=msg;reject(new Error(msg));
 },{enableHighAccuracy:false,timeout:8000,maximumAge:60000});
})}
locationButton?.addEventListener('click',async()=>{
 if(locationButton.disabled)return;
 locationButton.disabled=true;locationButton.textContent='جارٍ تحديد الموقع...';
 try{await locateDelivery()}catch(e){}
 finally{locationButton.disabled=false;locationButton.textContent=deliveryLocation?'تم تحديد الموقع ✓':'تحديد موقعي الآن'}
});
$('#checkout').onsubmit=async e=>{
  e.preventDefault();if(!cart.length)return alert('السلة فارغة');
  const submitButton=e.target.querySelector('button[type="submit"]');
  if(submitButton.disabled)return;
  submitButton.disabled=true;submitButton.textContent='جارٍ حفظ الطلب...';
  const f=new FormData(e.target);
  const body={customer:f.get('customer'),phone:f.get('phone'),address:f.get('address'),payment:f.get('payment'),delivery_location:deliveryLocation,items:cart.map(x=>({id:x.id,quantity:x.quantity}))};
  try{
    const r=await fetch('/api/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
    const data=await r.json();if(!r.ok)throw new Error(data.error||'تعذر إرسال الطلب');
    const categoryNames={mens:'ملابس رجالية',kids:'ملابس أولاد',shoes:'أحذية'};
    const subcategoryNames={"shoes-girls":"أحذية بناتي","shoes-boys":"أحذية ولادي","shoes-youth":"أحذية شبابي","shoes-men-sandals":"صنادل رجالي","shoes-men-boots":"جزمات رجالي","shoes-men-booties":"بواتي رجالي","shoes-men":"أحذية رجالي","shoes-women-boots":"جزمات نسائي","shoes-women-sandals":"صنادل نسائي","shoes-women-booties":"بواتي نسائي","shoes-women":"أحذية نسائي","mens-pants":"بناطيل رجالي","mens-shirts":"قمصان رجالي","mens-undershirts":"فنائل رجالي","mens-maawiz":"معاوز رجالي","mens-shawls":"شيلان رجالي","mens-other":"ملابس رجالية أخرى","kids-pants":"بناطيل أولادي","kids-shirts":"قمصان أولادي","kids-undershirts":"فنائل أولادي","kids-maawiz":"معاوز أولادي","kids-shawls":"شيلان أولادي","kids-other":"ملابس أولادي أخرى"};
    const itemLines=cart.map((item,index)=>{const category=subcategoryNames[item.subcategory]||categoryNames[item.category]||'غير محدد';const subtotal=Number(item.price)*Number(item.quantity);const productUrl='https://abu-dail-store.onrender.com/share/product/'+encodeURIComponent(item.id);return (index+1)+'. '+item.name+'\n   التصنيف: '+category+'\n   الكمية: '+item.quantity+'\n   سعر القطعة: '+money(item.price)+'\n   الإجمالي: '+money(subtotal)+'\n   صورة وتفاصيل المنتج: '+productUrl}).join('\n\n');
    const paymentNames={cod:'الدفع عند الاستلام',jeeb:'محفظة جيب',alkuraimi:'محفظة الكريمي',floosak:'محفظة فلوسك',other:'محفظة أخرى (التحويل إلى 772008486)'};
    const message='🛍️ طلب جديد من متجر أبو دائل\n'+'━━━━━━━━━━━━━━\n'+'رقم الطلب: #'+data.id+'\n\n'+'👤 بيانات العميل\n'+'الاسم: '+body.customer+'\n'+'الهاتف: '+body.phone+'\n'+'العنوان: '+body.address+'\n'+'موقع التوصيل: '+(deliveryLocation?'https://www.google.com/maps?q='+deliveryLocation.latitude+','+deliveryLocation.longitude+' (دقة تقريبية '+deliveryLocation.accuracy+' متر)':'لم يرسل العميل إحداثيات GPS؛ يرجى الاعتماد على العنوان المكتوب')+'\n'+'طريقة الدفع: '+(paymentNames[body.payment]||body.payment)+'\n\n'+'📦 تفاصيل المنتجات\n'+itemLines+'\n\n'+'💰 إجمالي الطلب: '+money(data.total)+'\n'+'━━━━━━━━━━━━━━\nيرجى تأكيد استلام الطلب.';
    cart=[];drawCart();deliveryLocation=null;mapPreview.hidden=true;locationStatus.textContent='لم يتم تحديد الموقع بعد.';
    submitButton.disabled=true;submitButton.textContent='تم تسجيل الطلب — جارٍ فتح واتساب...';
    const encodedMessage=encodeURIComponent(message);
    const whatsappAppUrl='whatsapp://send?phone=967772008486&text='+encodedMessage;
    const whatsappWebUrl='https://wa.me/967772008486?text='+encodedMessage;
    if(/Android/i.test(navigator.userAgent)){
      let appOpened=false;
      const markAppOpened=()=>{if(document.visibilityState==='hidden')appOpened=true;};
      document.addEventListener('visibilitychange',markAppOpened);
      location.href=whatsappAppUrl;
      setTimeout(()=>{document.removeEventListener('visibilitychange',markAppOpened);if(!appOpened&&document.visibilityState==='visible')location.href=whatsappWebUrl;},1800);
    }else{
      location.href=whatsappAppUrl;
      setTimeout(()=>{if(document.visibilityState==='visible')location.href=whatsappWebUrl;},1400);
    }
  }catch(error){alert(error.message||'تعذر إرسال الطلب');submitButton.disabled=false;submitButton.textContent='تأكيد الطلب';}
};
document.querySelectorAll('.collection-card[data-filter]').forEach(card=>card.addEventListener('click',()=>{const target=document.querySelector('.filters [data-filter="'+card.dataset.filter+'"]');if(target){document.querySelectorAll('.filters button').forEach(x=>x.classList.remove('active'));target.classList.add('active');updateSubcategoryOptions();render()}}));
$('#year').textContent=new Date().getFullYear();updateSubcategoryOptions();load();
document.querySelectorAll('.brand-logo').forEach(img=>{img.src='/abu-dael-logo.png?v=20261230-1';img.onerror=()=>{img.onerror=null;img.src='/abu-dael-logo.svg?v=20261230-1'}});
