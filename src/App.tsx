import { useCallback, useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { CloudSun, Globe2, Map as MapIcon, Radio, CalendarDays, Volume2, VolumeX, Users, Compass, MessageCircle, Search, Menu, Sun, Wind, Droplets, Clock3 } from 'lucide-react';

type City = { name:string; country:string; lat:number; lng:number; timezone:string };
const cities:City[] = [
 {name:'新竹市',country:'台灣',lat:24.8047,lng:120.9714,timezone:'Asia/Taipei'},
 {name:'台北市',country:'台灣',lat:25.033,lng:121.5654,timezone:'Asia/Taipei'},
 {name:'東京',country:'日本',lat:35.6762,lng:139.6503,timezone:'Asia/Tokyo'},
 {name:'雪梨',country:'澳洲',lat:-33.8688,lng:151.2093,timezone:'Australia/Sydney'},
 {name:'倫敦',country:'英國',lat:51.5072,lng:-0.1276,timezone:'Europe/London'},
 {name:'紐約',country:'美國',lat:40.7128,lng:-74.006,timezone:'America/New_York'}
];
const governmentCameras=[
 {id:'68190',name:'台68線 20.9K',detail:'竹東端往竹東交流道',lat:24.783,lng:121.046,url:'https://cctvn.freeway.gov.tw/abs2mjpg/bmjpg?camera=68190'},
 {id:'69200',name:'台68線 23.0K',detail:'竹東端往竹東交流道',lat:24.776,lng:121.067,url:'https://cctvn.freeway.gov.tw/abs2mjpg/bmjpg?camera=69200'},
 {id:'69220',name:'台68線 5.9K',detail:'新竹二交流道往新竹一交流道',lat:24.807,lng:120.976,url:'https://cctvn.freeway.gov.tw/abs2mjpg/bmjpg?camera=69220'},
 {id:'69050',name:'台68線 7.2K',detail:'新竹二交流道往新竹一交流道',lat:24.805,lng:120.989,url:'https://cctvn.freeway.gov.tw/abs2mjpg/bmjpg?camera=69050'}
];
const weatherCode=(code:number)=> code===0?'晴朗':code<=2?'多雲':code===3?'陰天':code===45||code===48?'有霧':code>=51&&code<=67?'降雨':code>=71&&code<=77?'降雪':code>=80&&code<=82?'陣雨':code>=95?'雷雨':'天氣變化';
function zonedNewYear(year:number,timezone:string){
 let guess=Date.UTC(year+1,0,1);
 const fmt=new Intl.DateTimeFormat('en-US',{timeZone:timezone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
 for(let i=0;i<3;i++){
  const parts=fmt.formatToParts(new Date(guess));
  const get=(type:string)=>Number(parts.find(p=>p.type===type)?.value||0);
  const represented=Date.UTC(get('year'),get('month')-1,get('day'),get('hour'),get('minute'),get('second'));
  guess=Date.UTC(year+1,0,1)-(represented-guess);
 }
 return guess;
}
function GlobeView({onCity,city}:{onCity:(c:City)=>void;city:City}) {
 const host=useRef<HTMLDivElement>(null);
 const mapRef=useRef<maplibregl.Map|null>(null);
 const onCityRef=useRef(onCity);
 onCityRef.current=onCity;
 useEffect(()=>{
  if(!host.current)return;
  const map=new maplibregl.Map({
   container:host.current,
   style:{
    version:8,
    projection:{type:'globe'},
    sources:{osm:{type:'raster',tiles:['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],tileSize:256,minzoom:0,maxzoom:19,attribution:'© OpenStreetMap contributors'}},
    layers:[{id:'osm-raster',type:'raster',source:'osm',minzoom:0,maxzoom:19}],
    sky:{'atmosphere-blend':['interpolate',['linear'],['zoom'],0,1,5,1,7,0]}
   },
   center:[city.lng,city.lat],zoom:1.55,minZoom:0,maxZoom:19,maxPitch:70,attributionControl:true,cooperativeGestures:true
  });
  mapRef.current=map;
  map.addControl(new maplibregl.NavigationControl({showCompass:true,showZoom:true,visualizePitch:true}),'top-right');
  map.on('load',()=>{
   map.addSource('city-points',{type:'geojson',data:{type:'FeatureCollection',features:cities.map(c=>({type:'Feature',properties:{name:c.name,country:c.country},geometry:{type:'Point',coordinates:[c.lng,c.lat]}}))}});
   map.addLayer({id:'city-points',type:'circle',source:'city-points',paint:{'circle-radius':['interpolate',['linear'],['zoom'],1,3,6,6,12,9],'circle-color':'#57e3ff','circle-stroke-color':'#e5fbff','circle-stroke-width':1.5,'circle-opacity':0.95}});
   map.addLayer({id:'city-labels',type:'symbol',source:'city-points',layout:{'text-field':['get','name'],'text-font':['Open Sans Semibold','Arial Unicode MS Regular'],'text-size':['interpolate',['linear'],['zoom'],1,10,7,13],'text-offset':[0,1.2],'text-allow-overlap':false},paint:{'text-color':'#e6f8ff','text-halo-color':'#071522','text-halo-width':1.5}});
   map.on('click','city-points',e=>{const name=String(e.features?.[0]?.properties?.name||'');const found=cities.find(c=>c.name===name);if(found)onCityRef.current(found);});
   map.on('mouseenter','city-points',()=>{map.getCanvas().style.cursor='pointer';});
   map.on('mouseleave','city-points',()=>{map.getCanvas().style.cursor='';});
  });
  const resize=()=>map.resize();window.addEventListener('resize',resize);
  return()=>{window.removeEventListener('resize',resize);map.remove();mapRef.current=null;};
 },[]);
 useEffect(()=>{const map=mapRef.current;if(!map)return;map.flyTo({center:[city.lng,city.lat],zoom:Math.max(map.getZoom(),5.2),duration:1400,essential:true});},[city]);
 return <div className="globe-canvas maplibre-globe" ref={host}/>;
}
function Recenter({city}:{city:City}) { const map=useMap(); useEffect(()=>{map.flyTo([city.lat,city.lng],11,{duration:1.2});},[city,map]); return null; }
export default function App(){
 const [view,setView]=useState<'3d'|'2d'>('3d');
 const [city,setCity]=useState<City>(cities[0]);
 const [weather,setWeather]=useState<any>(null);
 const [forecast,setForecast]=useState<any[]>([]);
 const [weatherBusy,setWeatherBusy]=useState(false);
 const [voice,setVoice]=useState(false);
 const [spoken,setSpoken]=useState(false);
 const [tab,setTab]=useState('探索');
 const [query,setQuery]=useState('');
 const [countdown,setCountdown]=useState('');
 const [localTime,setLocalTime]=useState('');
 const [liveOpen,setLiveOpen]=useState(false);
 const [selectedLive,setSelectedLive]=useState('69220');
 const [streamError,setStreamError]=useState(false);
 const [menu,setMenu]=useState(false);
 const pickCity=useCallback((c:City)=>{setCity(c);setWeather(null);},[]);
 useEffect(()=>{
  let active=true; setWeatherBusy(true);
  fetch(`https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lng}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=${encodeURIComponent(city.timezone)}&forecast_days=5`)
   .then(r=>{if(!r.ok)throw new Error('weather');return r.json()}).then(d=>{if(active){setWeather(d.current);setForecast((d.daily?.time||[]).map((date:string,i:number)=>({date,code:d.daily.weather_code[i],max:d.daily.temperature_2m_max[i],min:d.daily.temperature_2m_min[i],rain:d.daily.precipitation_probability_max[i]})));}})
   .catch(()=>{if(active){setWeather(null);setForecast([])}}).finally(()=>active&&setWeatherBusy(false));
  return()=>{active=false};
 },[city]);
 useEffect(()=>{
  const update=()=>{
   const now=new Date();
   setLocalTime(new Intl.DateTimeFormat('zh-TW',{timeZone:city.timezone,dateStyle:'medium',timeStyle:'medium'}).format(now));
   const year=Number(new Intl.DateTimeFormat('en-US',{timeZone:city.timezone,year:'numeric'}).format(now));
   const ms=zonedNewYear(year,city.timezone)-now.getTime();
   const days=Math.max(0,Math.floor(ms/86400000)),hours=Math.max(0,Math.floor(ms/3600000)%24),mins=Math.max(0,Math.floor(ms/60000)%60),secs=Math.max(0,Math.floor(ms/1000)%60);
   setCountdown(`${days}天 ${String(hours).padStart(2,'0')}:${String(mins).padStart(2,'0')}:${String(secs).padStart(2,'0')}`);
  };
  update();const t=setInterval(update,1000);return()=>clearInterval(t);
 },[city]);
 const greet=()=>{if(!voice||spoken)return; if('speechSynthesis'in window){speechSynthesis.cancel();speechSynthesis.speak(new SpeechSynthesisUtterance('玩家你好，歡迎來到 Earth Online。'));}setSpoken(true);};
 useEffect(()=>{if(voice)greet();else setSpoken(false)},[voice]);
 const filtered=cities.filter(c=>(c.name+c.country).includes(query));
 const weatherLabel=weather?weatherCode(weather.weather_code):'等待天氣資料';
 const selectedCamera=governmentCameras.find(c=>c.id===selectedLive)||governmentCameras[0];
 return <div className="app-shell">
  <header className="topbar"><button className="icon-btn mobile-menu" onClick={()=>setMenu(!menu)}><Menu/></button><div className="brand"><div className="brand-mark"><Globe2/></div><div><b>EARTH ONLINE</b><small>ONE PLANET · MANY STORIES</small></div></div><div className="top-search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="搜尋城市、國家..." />{query&&<div className="search-results">{filtered.map(c=><button key={c.name} onClick={()=>{pickCity(c);setQuery('')}}>{c.name} · {c.country}</button>)}</div>}</div><div className="top-actions"><span className="online"><i/> WORLD ONLINE</span><button className="icon-btn" title="語音問候" onClick={()=>setVoice(!voice)}>{voice?<Volume2/>:<VolumeX/>}</button><div className="avatar">E</div></div></header>
  <div className="layout">
   <aside className={menu?'sidebar show':'sidebar'}><div className="side-label">WORLD</div>{[['探索',Compass],['地球地圖',MapIcon],['即時直播',Radio],['跨年活動',CalendarDays],['天氣中心',CloudSun],['社群交流',MessageCircle],['玩家列表',Users]].map(([name,Icon]:any)=><button key={name} className={tab===name?'nav-item active':'nav-item'} onClick={()=>{setTab(name);setMenu(false);if(name==='地球地圖')setView('2d');if(name==='探索')setView('3d');if(name==='即時直播')setLiveOpen(true)}}><Icon size={18}/>{name}</button>)}<div className="sidebar-bottom"><div className="mini-status"><span className="pulse"/>系統運作中</div><small>EARTH ONLINE · ALPHA</small></div></aside>
   <main className="main-content"><div className="welcome-row"><div><div className="eyebrow">YOUR WORLD, CONNECTED</div><h1>探索地球，連結世界。</h1><p>從新竹出發，探索每一座城市的即時脈動。</p></div><div className="view-switch"><button className={view==='3d'?'selected':''} onClick={()=>setView('3d')}><Globe2 size={16}/> 3D 地球</button><button className={view==='2d'?'selected':''} onClick={()=>setView('2d')}><MapIcon size={16}/> 2D 地圖</button></div></div>
    <section className="world-card"><div className="world-head"><div><span className="live-dot"/> LIVE WORLD VIEW <span className="muted">· {city.name}, {city.country}</span></div><span className="coords">{city.lat.toFixed(3)}°N / {city.lng.toFixed(3)}°E</span></div>{view==='3d'?<GlobeView onCity={pickCity} city={city}/>:<MapContainer center={[city.lat,city.lng]} zoom={7} scrollWheelZoom className="map-view"><TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>{cities.map(c=><Marker key={c.name} position={[c.lat,c.lng]} eventHandlers={{click:()=>pickCity(c)}}><Popup>{c.name} · {c.country}</Popup></Marker>)}<Recenter city={city}/></MapContainer>}<div className="world-overlay"><span><Globe2 size={14}/> {view==='3d'?'INTERACTIVE 3D GLOBE':'INTERACTIVE MAP'}</span><span>點擊城市標記探索</span></div></section>
    <div className="section-heading"><div><span className="eyebrow">CITY INTELLIGENCE</span><h2>{city.name} 城市資訊</h2></div><select value={city.name} onChange={e=>pickCity(cities.find(c=>c.name===e.target.value)!)}>{cities.map(c=><option key={c.name} value={c.name}>{c.name}</option>)}</select></div>
    <div className="info-grid"><section className="panel weather-panel"><div className="panel-title"><div><CloudSun size={18}/> 即時天氣</div><span className="live-tag">LIVE</span></div>{weatherBusy?<div className="loading">正在取得天氣資料…</div>:weather?<><div className="weather-main"><div><strong>{Math.round(weather.temperature_2m)}°</strong><span>{weatherLabel}</span></div><Sun size={46}/></div><div className="weather-stats"><div><Droplets/><span>濕度</span><b>{weather.relative_humidity_2m}%</b></div><div><Wind/><span>風速</span><b>{weather.wind_speed_10m} km/h</b></div><div><CloudSun/><span>體感</span><b>{Math.round(weather.apparent_temperature)}°C</b></div></div></>:<div className="loading">天氣資料暫時無法載入</div>}</section>
    <section className="panel forecast-panel"><div className="panel-title"><div><CalendarDays size={18}/> 未來五天天氣預測</div><span className="muted">FORECAST</span></div><div className="forecast-list">{forecast.map((f,i)=><div className="forecast-day" key={f.date}><span>{i===0?'今天':new Date(f.date+'T00:00:00').toLocaleDateString('zh-TW',{weekday:'short'})}</span><span className="forecast-icon">{f.code===0?'☀':f.code<=3?'☁':'🌧'}</span><b>{Math.round(f.max)}°</b><span className="muted">{Math.round(f.min)}°</span><small>{f.rain}%</small></div>)}</div></section></div>
    <div className="info-grid lower-grid"><section className="panel newyear-panel"><div className="panel-title"><div><CalendarDays size={18}/> 全球跨年倒數</div><span className="live-tag">TIME ZONE</span></div><div className="city-clock"><div><small>{city.name} 當地時間</small><b>{localTime}</b></div><Clock3 size={24}/></div><div className="countdown-label">距離當地下一個新年</div><div className="countdown">{countdown||'載入中…'}</div><p>跨年時刻將依城市時區各自觸發，後續可加入全球煙火直播與跨年聊天室。</p></section>
    <section className="panel live-panel"><div className="panel-title"><div><Radio size={18}/> 地球即時直播</div><span className="muted">PUBLIC STREAMS</span></div><div className="live-preview"><div className="broadcast-icon"><Radio size={26}/></div><div><b>探索世界各地的即時影像</b><small>直播來源需經授權或使用公開播放嵌入。</small></div></div><button className="primary-btn" onClick={()=>setLiveOpen(true)}>開啟直播探索</button></section></div>
    <footer>EARTH ONLINE <span>·</span> 探索世界，從此刻開始。 <span className="footer-right">Weather data: Open-Meteo · Map: OpenStreetMap</span></footer>
   </main>
  </div>
  {liveOpen&&<div className="modal-backdrop" onClick={()=>setLiveOpen(false)}><div className="modal" onClick={e=>e.stopPropagation()}><div className="modal-head"><div><Radio/> <b>地球即時直播</b></div><button className="icon-btn" onClick={()=>setLiveOpen(false)}>×</button></div><p className="muted">政府公開路況影像。選擇攝影機後直接載入交通部高速公路局 MJPEG 影像；若來源暫停或瀏覽器無法顯示，可開啟官方來源頁面。</p><div className="live-camera-list">{governmentCameras.map(camera=><button className={selectedLive===camera.id?'live-choice selected-camera':'live-choice'} key={camera.id} onClick={()=>{setSelectedLive(camera.id);setStreamError(false)}}><span><b>{camera.name}</b><small>{camera.detail}</small></span><span>{selectedLive===camera.id?'觀看中':'開啟'}</span></button>)}</div><div className="stream-frame"><div className="stream-frame-head"><b>{selectedCamera.name} · 政府公開影像</b><span className="live-tag">OFFICIAL SOURCE</span></div>{streamError?<div className="stream-placeholder"><Radio size={28}/><b>影像暫時無法內嵌顯示</b><small>請使用下方官方來源連結查看</small></div>:<img key={selectedCamera.id} src={selectedCamera.url} alt={selectedCamera.name+' 即時影像'} onError={()=>setStreamError(true)}/>}<a className="source-link" href={selectedCamera.url} target="_blank" rel="noreferrer">在新頁面開啟原始影像 ↗</a></div><div className="official-links"><a href="https://data.gov.tw/dataset/177858" target="_blank" rel="noreferrer">新竹市消防局：16處車行地下道視訊資料</a><a href="https://fhyv.wra.gov.tw/fhyv2/monitor/cctv" target="_blank" rel="noreferrer">水利署：全台防災即時影像</a><a href="https://1968.freeway.gov.tw/" target="_blank" rel="noreferrer">高速公路1968官方路況平台</a></div></div></div>}
 </div>;
}