
document.addEventListener('DOMContentLoaded', function(){
  // Load documents
  fetch('data/documents.json').then(r=>r.json()).then(docs=>{
    window.DOCUMENTS = docs;
    renderDocuments(docs);
    populateTypeFilter(docs);
  });

  // Documents filtering & sorting
  function populateTypeFilter(docs){
    const types = Array.from(new Set(docs.map(d=>d.type)));
    const sel = document.getElementById('filter-type');
    if(!sel) return;
    types.forEach(t=>{
      const opt = document.createElement('option'); opt.value=t; opt.textContent=t.charAt(0).toUpperCase()+t.slice(1);
      sel.appendChild(opt);
    });
    sel.addEventListener('change', applyFilters);
    document.getElementById('sort-select')?.addEventListener('change', applyFilters);
  }
  function applyFilters(){
    const type = document.getElementById('filter-type')?.value || '';
    const sort = document.getElementById('sort-select')?.value || 'date-desc';
    let list = window.DOCUMENTS.slice();
    if(type) list = list.filter(d=>d.type===type);
    // sort
    if(sort==='date-desc') list.sort((a,b)=> new Date(b.date)-new Date(a.date));
    if(sort==='date-asc') list.sort((a,b)=> new Date(a.date)-new Date(b.date));
    if(sort==='relevance-desc') list.sort((a,b)=> b.relevance - a.relevance);
    renderDocuments(list);
  }
  function renderDocuments(list){
    const grid = document.getElementById('documentsGrid');
    if(!grid) return;
    grid.innerHTML = '';
    if(list.length===0){ grid.innerHTML='<p class="text-muted">No documents found.</p>'; return; }
    list.forEach(d=>{
      const col = document.createElement('div'); col.className='col-md-4';
      col.innerHTML = `<div class="card h-100">
        <img src="assets/images/doc-thumb.jpg" class="card-img-top" alt="${d.title}">
        <div class="card-body d-flex flex-column">
          <h5 class="card-title">${d.title}</h5>
          <p class="text-muted small">Date: ${d.date} • Source: ${d.source}</p>
          <p class="card-text">${d.summary}</p>
          <div class="mt-auto">
            <button class="btn btn-sm btn-primary me-2" data-id="${d.id}" onclick="openDocModal('${d.id}')">Details</button>
            <a href="${d.file}" class="btn btn-sm btn-outline-secondary" target="_blank">Open PDF</a>
          </div>
        </div></div>`;
      grid.appendChild(col);
    });
  }

  window.openDocModal = function(id){
    const doc = window.DOCUMENTS.find(x=>x.id===id);
    if(!doc) return;
    document.getElementById('docModalTitle').textContent = doc.title;
    document.getElementById('docModalMeta').textContent = `Date: ${doc.date} • Source: ${doc.source} • Relevance: ${doc.relevance}`;
    document.getElementById('docModalSummary').textContent = doc.summary;
    document.getElementById('docFrame').src = doc.file;
    const docModal = new bootstrap.Modal(document.getElementById('docModal'));
    docModal.show();
  };

  // Gallery
  fetch('data/gallery.json').then(r=>r.json()).then(items=>{
    const grid = document.getElementById('galleryGrid');
    const cats = Array.from(new Set(items.map(i=>i.category)));
    const filterBar = document.getElementById('galleryFilters');
    if(filterBar){
      const allBtn = document.createElement('button'); allBtn.className='btn btn-sm btn-outline-primary me-1 mb-1'; allBtn.textContent='All';
      allBtn.addEventListener('click', ()=> renderGallery(items));
      filterBar.appendChild(allBtn);
      cats.forEach(c=>{
        const b = document.createElement('button'); b.className='btn btn-sm btn-outline-primary me-1 mb-1'; b.textContent=c; b.addEventListener('click', ()=> renderGallery(items.filter(x=>x.category===c)));
        filterBar.appendChild(b);
      });
    }
    renderGallery(items);
  });

  function renderGallery(list){
    const grid = document.getElementById('galleryGrid');
    if(!grid) return;
    grid.innerHTML='';
    list.forEach(i=>{
      const col = document.createElement('div'); col.className='col-sm-6 col-md-4 col-lg-3';
      col.innerHTML = `<figure class="figure">
        <img src="${i.thumb}" class="figure-img img-fluid rounded gallery-thumb" alt="${i.caption}" data-large="${i.large}" data-caption="${i.caption}">
        <figcaption class="figure-caption small text-muted">${i.caption}</figcaption>
      </figure>`;
      grid.appendChild(col);
    });
    // attach click handlers
    document.querySelectorAll('.gallery-thumb').forEach(img=>{
      img.addEventListener('click', function(){
        const src = this.dataset.large;
        const caption = this.dataset.caption;
        document.getElementById('galleryModalImg').src = src;
        document.getElementById('galleryModalCaption').textContent = caption;
        document.getElementById('galleryDownload').href = src;
        document.getElementById('galleryModalImg').style.transform = 'scale(1)';
        document.getElementById('zoomIn').onclick = ()=> { let s = getScale(); s+=0.2; setScale(s); };
        document.getElementById('zoomOut').onclick = ()=> { let s = getScale(); s = Math.max(1, s-0.2); setScale(s); };
        document.getElementById('resetZoom').onclick = ()=> setScale(1);
        const gmodal = new bootstrap.Modal(document.getElementById('galleryModal'));
        gmodal.show();
      });
    });
  }

  function getScale(){
    const img = document.getElementById('galleryModalImg');
    const t = img.style.transform;
    const m = t.match(/scale\(([^)]+)\)/);
    return m ? parseFloat(m[1]) : 1;
  }
  function setScale(s){
    document.getElementById('galleryModalImg').style.transform = 'scale('+s+')';
  }

});
