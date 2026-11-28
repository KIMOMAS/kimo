import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { getFirebaseServices } from "./firebase";
import { addDoc, collection } from "firebase/firestore";
import {
  Bell, ChevronDown, CircleHelp, ClipboardList, HeartHandshake, Home,
  LayoutDashboard, LocateFixed, LogOut, MapPin, Menu, PackageCheck,
  Search, Settings, ShieldCheck, Users, X, Plus, ArrowLeft, Phone,
  Navigation, Check, Clock3, Building2, HandHeart, UserRound,
  AlertCircle, Send, MoreHorizontal, SlidersHorizontal
} from "lucide-react";
import "./styles.css";

const firebaseServices = getFirebaseServices();

function readLocalRequests() {
  try {
    return JSON.parse(localStorage.getItem("fazaa_requests") || "[]");
  } catch {
    return [];
  }
}

function readOfflineQueue() {
  try {
    return JSON.parse(localStorage.getItem("fazaa_offline_queue") || "[]");
  } catch {
    return [];
  }
}

async function syncOfflineQueue() {
  if (!navigator.onLine || !firebaseServices?.db) return;
  const queue = readOfflineQueue();
  if (!queue.length) return;

  const remaining = [];
  for (const item of queue) {
    try {
      await addDoc(collection(firebaseServices.db, "helpRequests"), item);
    } catch {
      remaining.push(item);
    }
  }
  localStorage.setItem("fazaa_offline_queue", JSON.stringify(remaining));
  if (!remaining.length) {
    window.dispatchEvent(new CustomEvent("fazaa-queue-synced"));
  }
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
}

const requestsSeed = [
  { id: "REQ-1048", name: "أسرة عثمان محمد", city: "بحري", area: "شمال بحري", category: "غذاء ومواد تموينية", status: "بانتظار مراجعة", people: 6, urgency: "عاجل", time: "منذ 12 دقيقة", phone: "0912345678" },
  { id: "REQ-1047", name: "أم سليمان عبد الله", city: "الخرطوم", area: "جبرة", category: "إسكان مؤقت", status: "قيد التنفيذ", people: 4, urgency: "عالي", time: "منذ 38 دقيقة", phone: "0919876543" },
  { id: "REQ-1046", name: "أسرة الحاج بابكر", city: "أم درمان", area: "الملازمين", category: "رعاية صحية", status: "تم التسليم", people: 5, urgency: "متوسط", time: "منذ ساعتين", phone: "0923456781" },
  { id: "REQ-1045", name: "حسن أحمد علي", city: "الخرطوم", area: "الرياض", category: "ملابس واحتياجات", status: "قيد المراجعة", people: 2, urgency: "عادي", time: "منذ 3 ساعات", phone: "0934567812" }
];

const navItems = [
  { id: "overview", label: "الرئيسية", icon: LayoutDashboard },
  { id: "requests", label: "طلبات المساعدة", icon: ClipboardList, badge: "12" },
  { id: "deliveries", label: "التسليمات", icon: PackageCheck },
  { id: "volunteers", label: "المتطوعون", icon: Users },
  { id: "organizations", label: "المنظمات", icon: Building2 },
];

function App() {
  const [active, setActive] = useState("overview");
  const [role, setRole] = useState("المنظم");
  const [requests, setRequests] = useState(() => [...readLocalRequests(), ...requestsSeed]);
  const [modal, setModal] = useState(null);
  const [mobileNav, setMobileNav] = useState(false);
  const [filter, setFilter] = useState("الكل");
  const [online, setOnline] = useState(navigator.onLine);
  const [queuedCount, setQueuedCount] = useState(readOfflineQueue().length);

  useEffect(() => {
    const updateStatus = () => {
      setOnline(navigator.onLine);
      if (navigator.onLine) syncOfflineQueue();
    };
    window.addEventListener("online", updateStatus);
    window.addEventListener("offline", updateStatus);
    window.addEventListener("fazaa-queue-synced", () => setQueuedCount(0));
    updateStatus();
    return () => {
      window.removeEventListener("online", updateStatus);
      window.removeEventListener("offline", updateStatus);
    };
  }, []);

  const filteredRequests = useMemo(() =>
    filter === "الكل" ? requests : requests.filter(r => r.status === filter),
  [requests, filter]);

  return (
    <div className="app-shell">
      {!online && <div className="offline-banner"><AlertCircle size={16} />أنت تعمل دون اتصال — ستُحفظ الطلبات وترسل عند استعادة الإنترنت</div>}
      {online && queuedCount > 0 && <div className="sync-banner"><Clock3 size={16} />يوجد {queuedCount} طلب ينتظر المزامنة</div>}
      <aside className={`sidebar ${mobileNav ? "open" : ""}`}>
        <div className="brand">
          <div className="brand-mark"><HeartHandshake size={24} /></div>
          <div><strong>فزعة</strong><span>السودان</span></div>
          <button className="mobile-close" onClick={() => setMobileNav(false)}><X /></button>
        </div>
        <nav>
          <p className="nav-title">القائمة الرئيسية</p>
          {navItems.map(item => {
            const Icon = item.icon;
            return (
              <button key={item.id} className={active === item.id ? "nav-item active" : "nav-item"}
                onClick={() => { setActive(item.id); setMobileNav(false); }}>
                <Icon size={19} /><span>{item.label}</span>
                {item.badge && <b>{item.badge}</b>}
              </button>
            );
          })}
        </nav>
        <nav className="bottom-nav">
          <a className="nav-item" href="tel:+249124619143"><CircleHelp size={19} /><span>اتصل بالدعم: 0124619143</span></a>
          <a className="nav-item" href="mailto:mkymw827@gmail.com"><Send size={19} /><span>mkymw827@gmail.com</span></a>
          <button className="nav-item"><Settings size={19} /><span>الإعدادات</span></button>
        </nav>
        <div className="profile-mini">
          <div className="avatar">مأ</div>
          <div><strong>مأمون أحمد</strong><span>مدير المحتوى</span></div>
          <LogOut size={17} />
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <button className="menu-button" onClick={() => setMobileNav(true)}><Menu /></button>
          <div className="search">
            <Search size={18} />
            <input placeholder="ابحث عن طلب، متطوع، أو منظمة..." />
            <kbd>⌘ K</kbd>
          </div>
          <div className="top-actions">
            <button className="location-pill"><LocateFixed size={16} /><span>الخرطوم الكبرى</span><ChevronDown size={14} /></button>
            <button className="icon-button"><Bell size={19} /><i /></button>
            <div className="top-avatar">مأ</div>
          </div>
        </header>

        {active === "overview" && <Dashboard role={role} setRole={setRole} requests={requests} setModal={setModal} setActive={setActive} />}
        {active === "requests" && <RequestsPage requests={filteredRequests} filter={filter} setFilter={setFilter} setModal={setModal} />}
        {active === "deliveries" && <DeliveriesPage />}
        {active === "volunteers" && <DirectoryPage type="volunteer" />}
        {active === "organizations" && <DirectoryPage type="organization" />}
      </main>

      {modal === "request" && <RequestModal onClose={() => setModal(null)} onSubmit={(item) => {
        const localItems = readLocalRequests();
        localStorage.setItem("fazaa_requests", JSON.stringify([item, ...localItems]));
        setRequests(prev => [item, ...prev]);

        if (!navigator.onLine || !firebaseServices?.db) {
          const queue = readOfflineQueue();
          localStorage.setItem("fazaa_offline_queue", JSON.stringify([item, ...queue]));
          setQueuedCount(queue.length + 1);
        } else {
          addDoc(collection(firebaseServices.db, "helpRequests"), item).catch(() => {
            const queue = readOfflineQueue();
            localStorage.setItem("fazaa_offline_queue", JSON.stringify([item, ...queue]));
            setQueuedCount(queue.length + 1);
          });
        }
      }} />}
    </div>
  );
}

function Dashboard({ role, setRole, requests, setModal, setActive }) {
  return (
    <div className="content">
      <div className="page-heading">
        <div>
          <p className="eyebrow">السبت، 28 نوفمبر 2026</p>
          <h1>صباح الخير، مأمون <span>👋</span></h1>
        </div>
        <div className="heading-actions">
          <div className="role-switch">
            <ShieldCheck size={16} />
            <select value={role} onChange={e => setRole(e.target.value)}>
              <option>المنظم</option>
              <option>المتطوع</option>
              <option>المتبرع</option>
              <option>أسرة محتاجة</option>
            </select>
          </div>
          <button className="primary-button" onClick={() => setModal("request")}><Plus size={18} />طلب مساعدة جديد</button>
        </div>
      </div>

      <section className="stats-grid">
        <StatCard icon={<ClipboardList />} tone="green" label="إجمالي الطلبات" value="1,248" change="+12%" />
        <StatCard icon={<Clock3 />} tone="amber" label="بانتظار المراجعة" value="86" change="+8 طلبات" />
        <StatCard icon={<HeartHandshake />} tone="blue" label="المتطوعون النشطون" value="324" change="+24" />
        <StatCard icon={<PackageCheck />} tone="purple" label="تم تسليمها" value="973" change="+18%" />
      </section>

      <div className="dashboard-grid">
        <section className="panel activity-panel">
          <div className="panel-head">
            <div><h2>نشاط المساعدات</h2><p>مقارنة الطلبات والتسليمات خلال آخر 7 أيام</p></div>
            <button className="period-button">آخر 7 أيام <ChevronDown size={14} /></button>
          </div>
          <div className="chart">
            <div className="chart-labels"><span>60</span><span>45</span><span>30</span><span>15</span><span>0</span></div>
            <div className="bars">
              {[
                [38,25],[48,34],[42,31],[58,44],[52,40],[64,51],[72,57]
              ].map((pair,i) => (
                <div className="bar-group" key={i}>
                  <div className="bar request-bar" style={{height:`${pair[0]*1.65}px`}} />
                  <div className="bar delivery-bar" style={{height:`${pair[1]*1.65}px`}} />
                  <span>{["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"][i]}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="legend"><span><i className="green-dot" />طلبات جديدة</span><span><i className="gold-dot" />تم تسليمها</span></div>
        </section>

        <section className="panel map-panel">
          <div className="panel-head">
            <div><h2>مراكز الطلبات</h2><p>توزيع الطلبات على الخريطة</p></div>
            <button className="icon-button small"><MoreHorizontal size={18} /></button>
          </div>
          <div className="map">
            <div className="river" />
            <div className="road road-one" /><div className="road road-two" />
            <button className="map-pin pin-one"><span>24</span></button>
            <button className="map-pin pin-two"><span>18</span></button>
            <button className="map-pin pin-three"><span>31</span></button>
            <button className="map-pin pin-four"><span>9</span></button>
            <div className="map-label label-one">الخرطوم</div>
            <div className="map-label label-two">أم درمان</div>
            <div className="map-label label-three">بحري</div>
            <div className="map-controls"><button>+</button><button>−</button></div>
          </div>
        </section>
      </div>

      <section className="panel recent-panel">
        <div className="panel-head">
          <div><h2>أحدث طلبات المساعدة</h2><p>آخر الطلبات المضافة إلى المنصة</p></div>
          <button className="text-button" onClick={() => setActive("requests")}>عرض الكل <ArrowLeft size={16} /></button>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>رقم الطلب</th><th>الأسرة أو الفرد</th><th>الموقع</th><th>نوع المساعدة</th><th>الحالة</th><th /></tr></thead>
            <tbody>
              {requests.slice(0,4).map(r => (
                <tr key={r.id}>
                  <td><strong>#{r.id}</strong></td>
                  <td><div className="person-cell"><div className="mini-avatar">{r.name.charAt(0)}</div><div><b>{r.name}</b><span>{r.people} أفراد</span></div></div></td>
                  <td><div className="location-cell"><MapPin size={14} />{r.city}، {r.area}</div></td>
                  <td>{r.category}</td>
                  <td><Status status={r.status} /></td>
                  <td><button className="row-action"><MoreHorizontal size={18} /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function StatCard({icon, tone, label, value, change}) {
  return (
    <article className="stat-card">
      <div className={`stat-icon ${tone}`}>{icon}</div>
      <div className="stat-info"><span>{label}</span><strong>{value}</strong></div>
      <em className={tone === "amber" ? "amber-change" : ""}>{change}</em>
    </article>
  );
}

function Status({status}) {
  const cls = status.includes("تم") ? "delivered" : status.includes("تنفيذ") ? "progress" : "pending";
  return <span className={`status ${cls}`}><i />{status}</span>;
}

function RequestsPage({requests, filter, setFilter, setModal}) {
  return (
    <div className="content">
      <div className="page-heading">
        <div><p className="eyebrow">إدارة الحالات</p><h1>طلبات المساعدة</h1></div>
        <button className="primary-button" onClick={() => setModal("request")}><Plus size={18} />طلب مساعدة جديد</button>
      </div>
      <section className="panel full-table-panel">
        <div className="panel-toolbar">
          <div className="tabs">
            {["الكل","بانتظار مراجعة","قيد المراجعة","قيد التنفيذ","تم التسليم"].map(t =>
              <button key={t} className={filter === t ? "active" : ""} onClick={() => setFilter(t)}>{t}</button>
            )}
          </div>
          <button className="filter-button"><SlidersHorizontal size={16} />تصفية</button>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>رقم الطلب</th><th>الأسرة أو الفرد</th><th>الموقع</th><th>الاحتياج</th><th>الأولوية</th><th>الحالة</th><th /></tr></thead>
            <tbody>
              {requests.map(r => (
                <tr key={r.id}>
                  <td><strong>#{r.id}</strong><small>{r.time}</small></td>
                  <td><div className="person-cell"><div className="mini-avatar">{r.name.charAt(0)}</div><div><b>{r.name}</b><span>{r.people} أفراد</span></div></div></td>
                  <td><div className="location-cell"><MapPin size={14} />{r.city}، {r.area}</div></td>
                  <td>{r.category}</td>
                  <td><span className={`priority ${r.urgency === "عاجل" ? "urgent" : r.urgency === "عالي" ? "high" : ""}`}>{r.urgency}</span></td>
                  <td><Status status={r.status} /></td>
                  <td><button className="row-action"><MoreHorizontal size={18} /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function DeliveriesPage() {
  const stages = [
    { title: "تم قبول الطلب", text: "تمت المراجعة والتوثيق", done: true },
    { title: "تم تعيين متطوع", text: "أحمد سالم - 0912233445", done: true },
    { title: "المواد في الطريق", text: "آخر تحديث منذ 18 دقيقة", active: true },
    { title: "تم التسليم", text: "بانتظار تأكيد المستفيد" }
  ];
  return (
    <div className="content">
      <div className="page-heading"><div><p className="eyebrow">تتبع مباشر</p><h1>متابعة التسليمات</h1></div></div>
      <div className="delivery-layout">
        <section className="panel delivery-map">
          <div className="delivery-map-grid">
            <div className="route-line" /><div className="route-dot start" /><div className="route-dot end" />
            <div className="volunteer-marker"><Navigation size={18} /></div>
          </div>
          <div className="map-caption"><span><i />المتطوع متحرك الآن</span><strong>دقيقتان للوصول</strong></div>
        </section>
        <section className="panel timeline-card">
          <div className="delivery-title"><div><span>رقم التسليم</span><h2>#DEL-8821</h2></div><Status status="قيد التنفيذ" /></div>
          <div className="timeline">
            {stages.map((s,i) => <div className={`timeline-item ${s.done ? "done" : s.active ? "active" : ""}`} key={i}>
              <div className="timeline-mark">{s.done ? <Check size={14} /> : i + 1}</div>
              <div><strong>{s.title}</strong><span>{s.text}</span></div>
            </div>)}
          </div>
          <button className="outline-button"><Phone size={17} />الاتصال بالمتطوع</button>
        </section>
      </div>
    </div>
  );
}

function DirectoryPage({type}) {
  const people = type === "volunteer"
    ? [{n:"أحمد سالم", meta:"حي المقرن • 12 مهمة", s:"متاح"},{n:"نجلاء عبدالله", meta:"بحري • 9 مهام", s:"متاح"},{n:"محمد عثمان", meta:"أم درمان • 15 مهمة", s:"مشغول"}]
    : [
        {n:"CARE International", meta:"استجابة إنسانية دولية • السودان", s:"منظمة رسمية", url:"https://www.care-international.org/what-we-do/where-we-work/sudan"},
        {n:"UNHCR – المفوضية السامية للأمم المتحدة", meta:"الحماية واللجوء • السودان", s:"منظمة رسمية", url:"https://www.unhcr.org/sd/"},
        {n:"UNICEF السودان", meta:"حماية الأطفال والصحة والتعليم", s:"منظمة رسمية", url:"https://www.unicef.org/sudan/ar"},
        {n:"الهلال الأحمر السوداني", meta:"المساعدة الإنسانية الطارئة", s:"منظمة رسمية", url:"https://www.ifrc.org/national-societies-directory/sudanese-red-crescent-society"},
        {n:"World Food Programme", meta:"الأمن الغذائي وبرنامج السلة الغذائية", s:"منظمة رسمية", url:"https://www.wfp.org/countries/sudan"},
        {n:"IOM – المنظمة الدولية للهجرة", meta:"المساعدة والحماية والتنقل الآمن", s:"منظمة رسمية", url:"https://www.iom.int/countries/sudan"},
      ];
  return (
    <div className="content">
      <div className="page-heading"><div><p className="eyebrow">{type === "volunteer" ? "شبكة المساندة" : "الشركاء الموثقون"}</p><h1>{type === "volunteer" ? "المتطوعون" : "المنظمات والمبادرات"}</h1></div></div>
      <div className="directory-grid">
        {people.map((p,i) => <article className="directory-card" key={i}>
          <div className="directory-avatar">{type === "volunteer" ? <UserRound /> : <Building2 />}</div>
          <div className="directory-info"><h3>{p.n}</h3><p>{p.meta}</p></div>
          <Status status={p.s} />
          {p.url
            ? <a className="icon-button small organization-link" href={p.url} target="_blank" rel="noopener noreferrer" aria-label={`زيارة موقع ${p.n}`}><ArrowLeft /></a>
            : <button className="icon-button small"><MoreHorizontal /></button>}
        </article>)}
      </div>
    </div>
  );
}

function RequestModal({onClose,onSubmit}) {
  const [sent, setSent] = useState(false);
  const [locationStatus, setLocationStatus] = useState("لم يتم تحديد الموقع");
  if (sent) return (
    <div className="modal-backdrop">
      <div className="modal success-modal">
        <div className="success-icon"><Check size={28} /></div>
        <h2>{navigator.onLine ? "تم إرسال الطلب بنجاح" : "تم حفظ الطلب دون اتصال"}</h2>
        <p>{navigator.onLine ? "سيتم مراجعة طلبك والتواصل معك خلال أقرب وقت." : "سيُرسل تلقائيًا إلى المنصة عند استعادة الاتصال بالإنترنت."}</p>
        <button className="primary-button" onClick={onClose}>العودة للرئيسية</button>
      </div>
    </div>
  );
  const submit = e => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    onSubmit({
      id:`REQ-${1049+Math.floor(Math.random()*10)}`,
      name:data.get("name"),
      city:data.get("city"),
      area:data.get("area"),
      category:data.get("category"),
      status:"بانتظار مراجعة",
      people:Number(data.get("people")||1),
      urgency:"عاجل",
      time:"الآن",
      phone:data.get("phone"),
      locationStatus,
      createdAt: new Date().toISOString()
    });
    setSent(true);
  };
  return (
    <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <form className="modal" onSubmit={submit}>
        <div className="modal-head"><div><p className="eyebrow">نموذج آمن وسريع</p><h2>طلب مساعدة جديدة</h2></div><button type="button" className="icon-button" onClick={onClose}><X /></button></div>
        <div className="form-grid">
          <label className="full">اسم الأسرة أو مقدم الطلب<input name="name" required placeholder="مثال: أسرة عثمان محمد" /></label>
          <label>رقم الهاتف<input name="phone" required placeholder="09XXXXXXXX" /></label>
          <label>عدد الأفراد<input name="people" type="number" min="1" defaultValue="1" /></label>
          <label>الولاية<select name="city"><option>الخرطوم</option><option>بحري</option><option>أم درمان</option><option>ولاية الجزيرة</option></select></label>
          <label>الحي أو المنطقة<input name="area" required placeholder="اسم الحي" /></label>
          <label className="full">نوع المساعدة<select name="category"><option>غذاء ومواد تموينية</option><option>إسكان مؤقت</option><option>رعاية صحية</option><option>ملابس واحتياجات</option></select></label>
          <label className="full">وصف إضافي<textarea placeholder="اذكر الاحتياجات وتفاصيل الحالة بصورة مختصرة..." /></label>
        </div>
        <div className="location-detect"><LocateFixed size={18} /><div><strong>تحديد الموقع التلقائي</strong><span>{locationStatus}</span></div><button type="button" onClick={() => {
          if (!navigator.geolocation) { setLocationStatus("الموقع الجغرافي غير مدعوم"); return; }
          setLocationStatus("جار تحديد الموقع...");
          navigator.geolocation.getCurrentPosition(
            position => setLocationStatus(`${position.coords.latitude.toFixed(5)}, ${position.coords.longitude.toFixed(5)} — تم التحديد`),
            () => setLocationStatus("تعذر تحديد الموقع، يمكنك إدخال المنطقة يدويًا"),
            { enableHighAccuracy:true, timeout:10000 }
          );
        }}>تحديد الموقع</button></div>
        <div className="modal-actions"><button type="button" className="outline-button" onClick={onClose}>إلغاء</button><button className="primary-button" type="submit"><Send size={17} />إرسال الطلب</button></div>
      </form>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
