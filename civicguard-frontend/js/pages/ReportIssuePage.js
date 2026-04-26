// ============================================================
// CivicGuard - Report Issue Page
// ============================================================

function ReportIssuePage() {
  const [step, setStep] = React.useState(1);
  const [form, setForm] = React.useState({
    title: '',
    description: '',
    category: '',
    priority: 'medium',
    images: [],
    location: { lat: 20.5937, lng: 78.9629, address: '' },
    status: 'pending',
  });
  const [submitting, setSubmitting] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);
  const [mapInit, setMapInit] = React.useState(false);
  const mapRef = React.useRef(null);
  const leafletMapRef = React.useRef(null);
  const markerRef = React.useRef(null);

  const sampleImages = [
    { url: ISSUE_IMAGES[0], name: 'photo_001.jpg', size: '2.3 MB' },
    { url: ISSUE_IMAGES[1], name: 'photo_002.jpg', size: '1.8 MB' },
  ];

  const [uploadedImages, setUploadedImages] = React.useState([]);

  async function reverseGeocode(lat, lng) {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`,
        { headers: { 'Accept-Language': 'en' } }
      );
      const data = await res.json();
      const a = data.address || {};
      const parts = [
        a.road || a.pedestrian || a.footway || a.path,
        a.suburb || a.neighbourhood || a.city_district || a.quarter,
        a.city || a.town || a.village || a.county,
      ].filter(Boolean);
      return parts.slice(0, 3).join(', ') || data.display_name.split(',').slice(0, 3).join(',').trim();
    } catch {
      return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
    }
  }

  function makePinIcon(color = '#1d4ed8') {
    return L.divIcon({
      html: `<div style="width:28px;height:28px;background:${color};border-radius:50% 50% 50% 0;border:3px solid white;box-shadow:0 2px 10px rgba(0,0,0,0.35);transform:rotate(-45deg)"></div>`,
      className: '',
      iconSize: [28, 28],
      iconAnchor: [14, 28],
    });
  }

  // Initialize map on step 2
  React.useEffect(() => {
    if (step === 2 && !mapInit) {
      setTimeout(() => {
        const container = document.getElementById('report-map');
        if (!container || container._leaflet_id) return;
        const zoom = form.location.address ? 15 : 5;
        const map = L.map('report-map').setView([form.location.lat, form.location.lng], zoom);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);
        const marker = L.marker([form.location.lat, form.location.lng], { icon: makePinIcon(), draggable: true, opacity: form.location.address ? 1 : 0 }).addTo(map);
        markerRef.current = marker;
        leafletMapRef.current = map;

        map.on('click', async e => {
          marker.setLatLng(e.latlng);
          marker.setOpacity(1);
          const address = await reverseGeocode(e.latlng.lat, e.latlng.lng);
          setForm(prev => ({ ...prev, location: { lat: e.latlng.lat, lng: e.latlng.lng, address } }));
        });
        marker.on('dragend', async e => {
          const pos = e.target.getLatLng();
          const address = await reverseGeocode(pos.lat, pos.lng);
          setForm(prev => ({ ...prev, location: { lat: pos.lat, lng: pos.lng, address } }));
        });
        setMapInit(true);
      }, 100);
    }
  }, [step]);

  async function handleImageAdd(e) {
    const file = e?.target?.files?.[0];
    if (!file) return;
    try {
      showToast('Uploading photo...', 'info');
      const { url } = await api.uploadFile(file);
      setUploadedImages(prev => [...prev, { url, name: file.name, size: (file.size / 1024 / 1024).toFixed(1) + ' MB' }]);
      setForm(prev => ({ ...prev, images: [...prev.images, url] }));
      showToast('Photo uploaded successfully!', 'success');
    } catch (err) {
      showToast('Upload failed: ' + err.message, 'error');
    }
  }

  function removeImage(idx) {
    const url = form.images[idx];
    if (url) api.deleteFile(url).catch(() => {});
    setUploadedImages(prev => prev.filter((_, i) => i !== idx));
    setForm(prev => ({ ...prev, images: prev.images.filter((_, i) => i !== idx) }));
  }

  function isStepValid() {
    if (step === 1) return form.title && form.description && form.category;
    if (step === 2) return form.location.address;
    if (step === 3) return true;
    return true;
  }

  async function handleSubmit() {
    setSubmitting(true);
    try {
      await AppState.addIssue({
        title: form.title,
        description: form.description,
        category: form.category,
        priority: form.priority,
        lat: form.location.lat,
        lng: form.location.lng,
        address: form.location.address,
        imageUrls: form.images,
      });
      setSubmitted(true);
      showToast('Issue reported successfully!', 'success');
    } catch {
      // error already shown by AppState
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <PageWrapper title="Report Issue" currentPage="report-issue">
        <div className="max-w-lg mx-auto text-center py-16">
          <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
            <i className="fa-solid fa-check-circle text-green-500 text-3xl"></i>
          </div>
          <h2 className="text-2xl font-black text-gray-900 mb-2" style={{ fontFamily: 'Space Grotesk' }}>
            Issue Reported! 🎉
          </h2>
          <p className="text-gray-500 mb-6">Your report has been submitted and is now visible on the public feed. Municipal authorities will be notified.</p>
          <div className="bg-blue-50 rounded-2xl p-4 mb-6 text-left">
            <div className="flex items-center gap-3 mb-2">
              <i className="fa-solid fa-flag text-blue-600"></i>
              <span className="font-semibold text-blue-900 text-sm">{form.title}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-blue-700">
              <i className="fa-solid fa-location-dot"></i>
              <span>{form.location.address}</span>
            </div>
          </div>
          <div className="flex gap-3 justify-center">
            <button onClick={() => AppState.navigate('public-feed')}
              className="px-6 py-3 rounded-xl border-2 border-blue-200 text-blue-600 font-semibold text-sm hover:bg-blue-50">
              View on Feed
            </button>
            <button onClick={() => { setSubmitted(false); setStep(1); setForm({ title:'',description:'',category:'',priority:'medium',images:[],location:{lat:20.5937,lng:78.9629,address:''},status:'pending'}); setUploadedImages([]); setMapInit(false); }}
              className="px-6 py-3 rounded-xl text-white font-semibold text-sm" style={{ background: 'linear-gradient(135deg, #1d4ed8, #3b82f6)' }}>
              Report Another
            </button>
          </div>
        </div>
      </PageWrapper>
    );
  }

  const steps = [
    { num: 1, label: 'Issue Details', icon: 'fa-file-lines' },
    { num: 2, label: 'Location', icon: 'fa-map-pin' },
    { num: 3, label: 'Photos', icon: 'fa-camera' },
    { num: 4, label: 'Review', icon: 'fa-eye' },
  ];

  return (
    <PageWrapper title="Report an Issue" subtitle="Help improve your city by reporting infrastructure problems" currentPage="report-issue">
      <div className="max-w-3xl mx-auto">
        {/* Step Progress */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-6 shadow-sm">
          <div className="flex items-center justify-between">
            {steps.map((s, i) => (
              <React.Fragment key={s.num}>
                <div className="flex flex-col items-center gap-2">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all
                    ${step >= s.num ? 'text-white shadow-md' : 'bg-gray-100 text-gray-400'}`}
                    style={step >= s.num ? { background: 'linear-gradient(135deg, #1d4ed8, #3b82f6)' } : {}}>
                    {step > s.num ? <i className="fa-solid fa-check text-xs"></i> : <i className={`fa-solid ${s.icon} text-xs`}></i>}
                  </div>
                  <span className={`text-xs font-medium hidden sm:block ${step >= s.num ? 'text-blue-700' : 'text-gray-400'}`}>{s.label}</span>
                </div>
                {i < steps.length - 1 && (
                  <div className={`flex-1 h-0.5 mx-2 transition-colors ${step > s.num ? 'bg-blue-400' : 'bg-gray-200'}`}></div>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Step Content */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm mb-6 slide-up">
          {/* Step 1: Issue Details */}
          {step === 1 && (
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-5">
                <i className="fa-solid fa-file-lines text-blue-600 mr-2"></i>
                Describe the Issue
              </h2>

              <div className="mb-5">
                <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wider">Issue Title *</label>
                <input className="form-input" placeholder="e.g., Large pothole on MG Road near City Mall"
                  value={form.title} onChange={e => setForm({...form, title: e.target.value})} />
              </div>

              <div className="mb-5">
                <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wider">Category *</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {CATEGORIES.map(cat => (
                    <button key={cat.id} onClick={() => setForm({...form, category: cat.id})}
                      className={`category-pill p-3 rounded-xl border-2 text-center transition-all ${form.category === cat.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-blue-200'}`}>
                      <i className={`fa-solid ${cat.icon} text-lg mb-1 block`} style={{ color: form.category === cat.id ? '#1d4ed8' : cat.color }}></i>
                      <span className={`text-xs font-medium ${form.category === cat.id ? 'text-blue-700' : 'text-gray-600'}`}>{cat.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-5">
                <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wider">Description *</label>
                <textarea className="form-input resize-none" rows={4} maxLength={500}
                  placeholder="Describe the issue in detail. Include how long it has been there, how it affects people, etc."
                  value={form.description} onChange={e => setForm({...form, description: e.target.value.slice(0, 500)})} />
                <p className={`text-xs mt-1 ${form.description.length >= 480 ? 'text-orange-500 font-medium' : 'text-gray-400'}`}>
                  {form.description.length}/500 characters
                </p>
              </div>

              <div className="mb-2">
                <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wider">Priority Level</label>
                <div className="flex gap-3">
                  {[
                    { val: 'high', color: '#dc2626', bg: '#fee2e2', label: 'High', icon: 'fa-circle-exclamation' },
                    { val: 'medium', color: '#d97706', bg: '#fef3c7', label: 'Medium', icon: 'fa-minus' },
                    { val: 'low', color: '#16a34a', bg: '#d1fae5', label: 'Low', icon: 'fa-arrow-down' },
                  ].map(p => (
                    <button key={p.val} onClick={() => setForm({...form, priority: p.val})}
                      className={`flex-1 py-2.5 rounded-xl border-2 text-sm font-semibold flex items-center justify-center gap-1.5 transition-all
                        ${form.priority === p.val ? 'border-current' : 'border-gray-200 hover:border-gray-300'}`}
                      style={form.priority === p.val ? { color: p.color, background: p.bg, borderColor: p.color + '60' } : {}}>
                      <i className={`fa-solid ${p.icon} text-xs`}></i>
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Location */}
          {step === 2 && (
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">
                <i className="fa-solid fa-map-pin text-blue-600 mr-2"></i>
                Pin the Location
              </h2>
              <p className="text-gray-500 text-sm mb-5">Click on the map to set the exact location, or drag the marker to adjust.</p>

              <div style={{ height: '350px' }} className="rounded-xl overflow-hidden border border-gray-200 mb-4">
                <div id="report-map" style={{ height: '100%', width: '100%' }}></div>
              </div>

              <div className="p-3 rounded-xl bg-blue-50 border border-blue-100 flex items-center gap-3 mb-4">
                <i className="fa-solid fa-location-dot text-blue-600"></i>
                <div>
                  <p className="text-xs font-semibold text-blue-900">Selected Location</p>
                  <p className="text-sm text-blue-700">{form.location.address}</p>
                  <p className="text-xs text-blue-500">{form.location.lat.toFixed(4)}, {form.location.lng.toFixed(4)}</p>
                </div>
                <button className="ml-auto px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-medium flex items-center gap-1"
                  onClick={async () => {
                    async function applyLocation(lat, lng) {
                      const address = await reverseGeocode(lat, lng);
                      setForm(prev => ({ ...prev, location: { lat, lng, address } }));
                      if (leafletMapRef.current) {
                        leafletMapRef.current.setView([lat, lng], 17);
                        if (markerRef.current) {
                          markerRef.current.setLatLng([lat, lng]);
                          markerRef.current.setOpacity(1);
                        }
                      }
                      showToast('Location updated!', 'success');
                    }

                    if (navigator.geolocation) {
                      showToast('Getting your GPS location...', 'info');
                      navigator.geolocation.getCurrentPosition(
                        pos => applyLocation(pos.coords.latitude, pos.coords.longitude),
                        async () => {
                          // HTTPS required for GPS on mobile — fall back to IP geolocation
                          try {
                            const res = await fetch('https://ipapi.co/json/');
                            const d = await res.json();
                            if (d.latitude) await applyLocation(d.latitude, d.longitude);
                            else showToast('Could not determine location', 'error');
                          } catch {
                            showToast('GPS unavailable. Click the map to set location manually.', 'warning');
                          }
                        },
                        { enableHighAccuracy: true, timeout: 8000 }
                      );
                    } else {
                      // No geolocation API — try IP fallback directly
                      showToast('Getting approximate location...', 'info');
                      try {
                        const res = await fetch('https://ipapi.co/json/');
                        const d = await res.json();
                        if (d.latitude) await applyLocation(d.latitude, d.longitude);
                        else showToast('Could not determine location', 'error');
                      } catch {
                        showToast('Location unavailable. Click the map to set manually.', 'warning');
                      }
                    }
                  }}>
                  <i className="fa-solid fa-crosshairs"></i> Use GPS
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wider">Address / Landmark</label>
                <input className="form-input" placeholder="Enter address or landmark"
                  value={form.location.address} onChange={e => setForm({...form, location: {...form.location, address: e.target.value}})} />
              </div>
            </div>
          )}

          {/* Step 3: Photos */}
          {step === 3 && (
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">
                <i className="fa-solid fa-camera text-blue-600 mr-2"></i>
                Add Photos
              </h2>
              <p className="text-gray-500 text-sm mb-5">Photos help authorities understand the issue better. Upload up to 5 images.</p>

              <label className="upload-zone mb-5 cursor-pointer block"
                onDragOver={e => { e.preventDefault(); e.currentTarget.classList.add('dragover'); }}
                onDragLeave={e => e.currentTarget.classList.remove('dragover')}
                onDrop={e => { e.preventDefault(); e.currentTarget.classList.remove('dragover'); handleImageAdd(e); }}>
                <input type="file" accept="image/*" className="hidden" onChange={handleImageAdd} />
                <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center mx-auto mb-3">
                  <i className="fa-solid fa-cloud-arrow-up text-blue-400 text-xl"></i>
                </div>
                <p className="font-semibold text-gray-700 mb-1">Drop photos here or click to upload</p>
                <p className="text-gray-400 text-sm">Supports JPG, PNG, HEIC • Max 10MB per file</p>
              </label>

              {uploadedImages.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {uploadedImages.map((img, idx) => (
                    <div key={idx} className="relative group rounded-xl overflow-hidden border border-gray-200">
                      <img src={img.url} alt="" className="w-full h-32 object-cover" />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                        <button onClick={() => removeImage(idx)}
                          className="opacity-0 group-hover:opacity-100 w-8 h-8 rounded-full bg-red-500 flex items-center justify-center transition-all">
                          <i className="fa-solid fa-trash text-white text-xs"></i>
                        </button>
                      </div>
                      <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-xs p-1.5 truncate">
                        {img.name}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-4 p-3 rounded-xl bg-yellow-50 border border-yellow-100">
                <p className="text-xs text-yellow-800">
                  <i className="fa-solid fa-triangle-exclamation mr-1"></i>
                  <strong>AI Verification (Coming Soon):</strong> Photos will be auto-verified using YOLO computer vision to ensure they show real infrastructure issues.
                </p>
              </div>
            </div>
          )}

          {/* Step 4: Review */}
          {step === 4 && (
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-5">
                <i className="fa-solid fa-eye text-blue-600 mr-2"></i>
                Review & Submit
              </h2>

              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-gray-50 border border-gray-100">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-semibold text-gray-900">{form.title || 'Untitled Issue'}</h3>
                    <div className="flex gap-2">
                      <PriorityBadge priority={form.priority} />
                      {form.category && <CategoryBadge categoryId={form.category} />}
                    </div>
                  </div>
                  <p className="text-sm text-gray-600">{form.description || 'No description provided'}</p>
                </div>

                <div className="p-4 rounded-xl bg-blue-50 border border-blue-100 flex items-center gap-3">
                  <i className="fa-solid fa-location-dot text-blue-600 text-lg"></i>
                  <div>
                    <p className="text-xs font-semibold text-blue-900">Location</p>
                    <p className="text-sm text-blue-700">{form.location.address}</p>
                  </div>
                </div>

                {uploadedImages.length > 0 && (
                  <div className="p-4 rounded-xl bg-gray-50 border border-gray-100">
                    <p className="text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wider">Photos ({uploadedImages.length})</p>
                    <div className="flex gap-2">
                      {uploadedImages.map((img, idx) => (
                        <img key={idx} src={img.url} alt="" className="w-16 h-16 rounded-lg object-cover border border-gray-200" />
                      ))}
                    </div>
                  </div>
                )}

                <div className="p-4 rounded-xl bg-green-50 border border-green-100">
                  <p className="text-xs font-semibold text-green-800 mb-1">What happens next?</p>
                  <ul className="text-xs text-green-700 space-y-1">
                    <li className="flex items-center gap-2"><i className="fa-solid fa-check text-xs"></i> Issue appears on public feed immediately</li>
                    <li className="flex items-center gap-2"><i className="fa-solid fa-check text-xs"></i> Citizens can upvote to prioritize it</li>
                    <li className="flex items-center gap-2"><i className="fa-solid fa-check text-xs"></i> Municipal authority will be notified</li>
                    <li className="flex items-center gap-2"><i className="fa-solid fa-check text-xs"></i> You'll receive status update notifications</li>
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Navigation Buttons */}
        <div className="flex justify-between">
          <button onClick={() => setStep(Math.max(1, step - 1))}
            disabled={step === 1}
            className="px-6 py-3 rounded-xl border-2 border-gray-200 text-gray-600 font-semibold text-sm hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all">
            <i className="fa-solid fa-arrow-left mr-2"></i>Previous
          </button>

          {step < 4 ? (
            <button onClick={() => setStep(step + 1)}
              disabled={!isStepValid()}
              className="px-8 py-3 rounded-xl text-white font-semibold text-sm shadow-md disabled:opacity-40 disabled:cursor-not-allowed transition-all hover:opacity-90"
              style={{ background: 'linear-gradient(135deg, #1d4ed8, #3b82f6)' }}>
              Next <i className="fa-solid fa-arrow-right ml-2"></i>
            </button>
          ) : (
            <button onClick={handleSubmit} disabled={submitting}
              className="px-8 py-3 rounded-xl text-white font-semibold text-sm shadow-md disabled:opacity-70 transition-all hover:opacity-90"
              style={{ background: 'linear-gradient(135deg, #16a34a, #22c55e)' }}>
              {submitting ? (
                <span className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  Submitting...
                </span>
              ) : (
                <><i className="fa-solid fa-paper-plane mr-2"></i>Submit Report</>
              )}
            </button>
          )}
        </div>
      </div>
    </PageWrapper>
  );
}
