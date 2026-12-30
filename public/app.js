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
async function load(){try{products=await (await fetch('/api/products')).json();render()}catch(e){$('#productGrid').textContent='تعذر تحميل المنتجات حالياً.'}}
function money(v){return Number(v||0).toLocaleString('ar-YE')+' ر.ي'}
function validProductImage(value){return typeof value==='string'&&(value.startsWith('data:image/')||value.startsWith('https://')||value.startsWith('http://'))}
function openImage(p){if(!validProductImage(p.image))return;const modal=$('#imageViewer'),img=$('#viewerImage');img.src=p.image;img.alt='صورة واضحة للمنتج: '+p.name;$('#viewerTitle').textContent=p.name;$('#viewerPrice').textContent=money(p.price);$('#viewerOldPrice').textContent=Number(p.oldPrice)>Number(p.price)?money(p.oldPrice):'';modal.classList.add('show');modal.setAttribute('aria-hidden','false');document.body.classList.add('viewer-open');$('#viewerClose').focus()}
function closeImage(){const modal=$('#imageViewer');modal.classList.remove('show');modal.setAttribute('aria-hidden','true');$('#viewerImage').removeAttribute('src');document.body.classList.remove('viewer-open')}
function render(){const f=document.querySelector('.filters button.active')?.dataset.filter||'all',sub=$('#subcategoryFilter').value,q=$('#search').value.trim().toLowerCase();$('#productGrid').innerHTML='';const list=products.filter(p=>(f==='all'||(f==='clothing'?(p.category==='mens'||p.category==='kids'):p.category===f))&&(sub==='all'||p.subcategory===sub)&&(`${p.name} ${p.description} ${subcats[p.subcategory]||''}`).toLowerCase().includes(q));$('#resultCount').textContent=list.length+' منتج';if(!list.length){$('#productGrid').textContent='لا توجد منتجات مطابقة.';return}for(const p of list){const el=document.createElement('article');el.className='product';const pic=document.createElement('div');pic.className='productpic';pic.textContent='AD';if(validProductImage(p.image)){const im=document.createElement('img');im.src=p.image;im.alt='عرض صورة '+p.name;im.loading='lazy';im.decoding='async';im.style='width:100%;height:100%;object-fit:cover';im.onerror=()=>{pic.classList.remove('zoomable');pic.removeAttribute('role');pic.removeAttribute('tabindex');pic.onclick=null;im.remove()};pic.textContent='';pic.append(im);pic.classList.add('zoomable');pic.tabIndex=0;pic.setAttribute('role','button');pic.setAttribute('aria-label','اضغط لعرض صورة '+p.name+' بالحجم الكامل');pic.onclick=()=>openImage(p);pic.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openImage(p)}};const hint=document.createElement('span');hint.className='zoom-hint';hint.textContent='اضغط لعرض الصورة كاملة';pic.append(hint)}const h=document.createElement('h3');h.textContent=p.name;const d=document.createElement('p');d.className='muted';d.textContent=(subcats[p.subcategory]||cats[p.category])+' · '+p.sizes;const pricebox=document.createElement('div');pricebox.className='price-line';const price=document.createElement('strong');price.className='price';price.textContent=money(p.price);pricebox.append(price);if(Number(p.oldPrice)>Number(p.price)){const old=document.createElement('del');old.className='old-price';old.textContent=money(p.oldPrice);pricebox.append(old);const discount=document.createElement('span');discount.className='discount-badge';discount.textContent='خصم '+Math.round((1-Number(p.price)/Number(p.oldPrice))*100)+'٪';el.append(discount)}const btn=document.createElement('button');btn.textContent='أضف للسلة';btn.onclick=()=>add(p.id);el.append(pic,h,d,pricebox,btn);$('#productGrid').append(el)}}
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
let pendingOrderShare=null;
const shareOrderButton=document.createElement('button');
shareOrderButton.type='button';shareOrderButton.className='primary';shareOrderButton.id='shareOrderImages';shareOrderButton.hidden=true;shareOrderButton.textContent='إرسال الطلب مع صور المنتجات إلى واتساب';
$('#checkout').append(shareOrderButton);
shareOrderButton.addEventListener('click',async()=>{
  if(!pendingOrderShare)return;
  const payload=pendingOrderShare;
  if(payload.files.length&&navigator.share&&navigator.canShare&&navigator.canShare({files:payload.files})){
    try{await navigator.share({title:'طلب جديد من متجر أبو دائل',text:payload.message,files:payload.files});shareOrderButton.hidden=true;pendingOrderShare=null;alert('تم فتح المشاركة. اختر واتساب ثم أرسل الصور والرسالة إلى المتجر.');}
    catch(error){if(error.name!=='AbortError')alert('تعذرت مشاركة الصور من هذا المتصفح. يمكنك إرسال تفاصيل الطلب نصياً، ثم إرفاق الصور يدوياً.');}
  }else{
    await navigator.clipboard?.writeText(payload.message).catch(()=>{});
    location.href='https://wa.me/967772008486?text='+encodeURIComponent(payload.message);
    alert(payload.files.length?'المتصفح لا يدعم مشاركة الصور. أرفق صور المنتجات يدوياً في واتساب.':'لا توجد صور محفوظة للمنتجات المطلوبة.');
  }
});
$('#checkout').onsubmit=async e=>{
  e.preventDefault();if(!cart.length)return alert('السلة فارغة');
  const submitButton=e.target.querySelector('button[type="submit"]');
  if(submitButton.disabled)return;
  submitButton.disabled=true;submitButton.textContent='جارٍ حفظ الطلب...';
  const f=new FormData(e.target),body={customer:f.get('customer'),phone:f.get('phone'),address:f.get('address'),payment:f.get('payment'),items:cart.map(x=>({id:x.id,quantity:x.quantity}))};
  try{
    const r=await fetch('/api/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
    const data=await r.json();if(!r.ok)throw new Error(data.error||'تعذر إرسال الطلب');
    const categoryNames={mens:'ملابس رجالية',kids:'ملابس أولاد',shoes:'أحذية'};
    const subcategoryNames={"shoes-girls":"أحذية بناتي","shoes-boys":"أحذية ولادي","shoes-youth":"أحذية شبابي","shoes-men-sandals":"صنادل رجالي","shoes-men-boots":"جزمات رجالي","shoes-men-booties":"بواتي رجالي","shoes-men":"أحذية رجالي","shoes-women-boots":"جزمات نسائي","shoes-women-sandals":"صنادل نسائي","shoes-women-booties":"بواتي نسائي","shoes-women":"أحذية نسائي","mens-pants":"بناطيل رجالي","mens-shirts":"قمصان رجالي","mens-undershirts":"فنائل رجالي","mens-maawiz":"معاوز رجالي","mens-shawls":"شيلان رجالي","mens-other":"ملابس رجالية أخرى","kids-pants":"بناطيل أولادي","kids-shirts":"قمصان أولادي","kids-undershirts":"فنائل أولادي","kids-maawiz":"معاوز أولادي","kids-shawls":"شيلان أولادي","kids-other":"ملابس أولادي أخرى"};
    const itemLines=cart.map((item,index)=>{const category=subcategoryNames[item.subcategory]||categoryNames[item.category]||'غير محدد';const subtotal=Number(item.price)*Number(item.quantity);return (index+1)+'. '+item.name+'\\n   التصنيف: '+category+'\\n   الكمية: '+item.quantity+'\\n   سعر القطعة: '+money(item.price)+'\\n   الإجمالي: '+money(subtotal)}).join('\\n\\n');
    const paymentNames={cod:'الدفع عند الاستلام',jeeb:'محفظة جيب',alkuraimi:'محفظة الكريمي',floosak:'محفظة فلوسك',other:'محفظة أخرى (التحويل إلى 772008486)'};
    const message='🛍️ طلب جديد من متجر أبو دائل\\n'+'━━━━━━━━━━━━━━\\n'+'رقم الطلب: #'+data.id+'\\n\\n'+'👤 بيانات العميل\\n'+'الاسم: '+body.customer+'\\n'+'الهاتف: '+body.phone+'\\n'+'العنوان: '+body.address+'\\n'+'طريقة الدفع: '+(paymentNames[body.payment]||body.payment)+'\\n\\n'+'📦 تفاصيل المنتجات\\n'+itemLines+'\\n\\n'+'💰 إجمالي الطلب: '+money(data.total)+'\\n'+'━━━━━━━━━━━━━━\\nيرجى تأكيد استلام الطلب.';
    const files=[];
    for(let n=0;n<cart.length;n++){
      const item=cart[n],product=products.find(p=>String(p.id)===String(item.id));
      if(!product||!validProductImage(product.image))continue;
      try{
        const response=await fetch(product.image);if(!response.ok)continue;
        const blob=await response.blob();if(!blob.size)continue;
        const mime=blob.type.startsWith('image/')?blob.type:'image/jpeg';
        const ext=mime.split('/')[1].replace('jpeg','jpg').replace(/[^a-z0-9]/gi,'')||'jpg';
        files.push(new File([blob],'abu-dail-product-'+item.id+'-'+(n+1)+'.'+ext,{type:mime}));
      }catch(error){console.warn('Product image could not be prepared',item.id,error);}
    }
    pendingOrderShare={message,files};
    shareOrderButton.hidden=false;
    shareOrderButton.textContent=files.length?'إرسال الطلب مع '+files.length+' صورة إلى واتساب':'إرسال تفاصيل الطلب إلى واتساب (لا توجد صور متاحة)';
    submitButton.hidden=true;
    cart=[];drawCart();
    alert('تم تسجيل الطلب رقم #'+data.id+'. اضغط الآن زر إرسال الطلب مع الصور، ثم اختر واتساب من قائمة المشاركة.');
  }catch(error){alert(error.message||'تعذر إرسال الطلب');submitButton.disabled=false;submitButton.textContent='تأكيد الطلب';}
};
document.querySelectorAll('.collection-card[data-filter]').forEach(card=>card.addEventListener('click',()=>{const target=document.querySelector('.filters [data-filter="'+card.dataset.filter+'"]');if(target){document.querySelectorAll('.filters button').forEach(x=>x.classList.remove('active'));target.classList.add('active');updateSubcategoryOptions();render()}}));
$('#year').textContent=new Date().getFullYear();updateSubcategoryOptions();load();
document.querySelectorAll('.brand-logo').forEach(img=>{img.src='/abu-dael-logo.png?v=20261230-1';img.onerror=()=>{img.onerror=null;img.src='/abu-dael-logo.svg?v=20261230-1'}});
