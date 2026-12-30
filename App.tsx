import React, { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import * as DocumentPicker from "expo-document-picker";
import { WebView } from "react-native-webview";
import { loadData, saveData } from "./src/storage";
import { extractLinksFromPdf } from "./src/pdf";
import { notifyNewHomework } from "./src/notifications";
import { AppData, Assignment, Profile, Video, EMPTY_DATA } from "./src/types";

type Tab = "Home" | "Homework" | "All videos" | "Revise";
const C = { ink:"#24344B", muted:"#7B8798", blue:"#2589D5", pale:"#EAF6FF", bg:"#F7FAFE", line:"#E7EDF4", yellow:"#FFF3D9" };
function Button({label,onPress}:{label:string;onPress:()=>void}) { return <Pressable onPress={onPress} style={st.button}><Text style={st.buttonText}>{label}</Text></Pressable>; }
function VideoRow({video,onPress}:{video:Video;onPress:()=>void}) {
  return <Pressable style={st.video} onPress={onPress}><View style={st.thumb}><Text style={{fontSize:24}}>▶️</Text></View><View style={{flex:1}}><Text style={st.videoTitle}>{video.title}</Text><Text style={st.muted}>{video.completed?"Watched ✓":"Ready to watch"}</Text></View><Text style={{fontSize:25,color:C.muted}}>›</Text></Pressable>;
}
export default function App() {
  const [data,setData]=useState<AppData>(EMPTY_DATA),[loaded,setLoaded]=useState(false),[tab,setTab]=useState<Tab>("Home");
  const [name,setName]=useState(""),[className,setClassName]=useState("PlayGroup"),[busy,setBusy]=useState(false),[player,setPlayer]=useState<Video|null>(null);
  useEffect(()=>{loadData().then(setData).catch(()=>Alert.alert("Storage error","Could not load saved data.")).finally(()=>setLoaded(true));},[]);
  useEffect(()=>{if(loaded)saveData(data).catch(()=>Alert.alert("Storage error","Could not save changes."));},[data,loaded]);
  const latest=data.assignments[0];
  const latestVideos=useMemo(()=>latest?latest.videoIds.map(id=>data.videos.find(v=>v.id===id)).filter(Boolean) as Video[]:[],[latest,data.videos]);
  const revise=useMemo(()=>data.videos.filter(v=>!v.lastWatchedAt||Date.now()-new Date(v.lastWatchedAt).getTime()>7*86400000),[data.videos]);
  const completed=latestVideos.filter(v=>v.completed).length;
  async function importPdf(uri:string,fileName:string) {
    setBusy(true);
    try {
      const links=await extractLinksFromPdf(uri),now=new Date().toISOString(),created:Video[]=[],ids:string[]=[];
      for(const link of links) {
        const id=new URL(link).searchParams.get("v"); if(!id)continue;
        let video=data.videos.find(v=>v.id===id);
        if(!video){video={id,youtubeId:id,url:link,title:"School video · "+id,addedAt:now,completed:false};created.push(video);}
        ids.push(id);
      }
      const assignment:Assignment={id:String(Date.now()),title:"Homework · "+new Date().toLocaleDateString(),receivedAt:now,fileName,videoIds:Array.from(new Set(ids))};
      setData(prev=>({...prev,videos:[...created,...prev.videos],assignments:[assignment,...prev.assignments]}));
      await notifyNewHomework(ids.length);
      Alert.alert("Homework imported",links.length?links.length+" video link(s) found. "+created.length+" new video(s) added.":"No selectable YouTube links found. Scanned PDFs need OCR.");
      setTab("Homework");
    } catch(e:any) { Alert.alert("PDF import failed",e?.message||"Try a text-based PDF."); }
    finally {setBusy(false);}
  }
  async function pickPdf() {
    const result=await DocumentPicker.getDocumentAsync({type:"application/pdf",copyToCacheDirectory:true});
    if(!result.canceled&&result.assets[0])await importPdf(result.assets[0].uri,result.assets[0].name);
  }
  function openVideo(v:Video){setData(p=>({...p,videos:p.videos.map(x=>x.id===v.id?{...x,lastWatchedAt:new Date().toISOString()}:x)}));setPlayer(v);}
  function markDone(v:Video){setData(p=>({...p,videos:p.videos.map(x=>x.id===v.id?{...x,completed:true,lastWatchedAt:new Date().toISOString()}:x)}));setPlayer(null);}
  if(!loaded)return <SafeAreaView style={st.center}><ActivityIndicator size="large" color={C.blue}/></SafeAreaView>;
  if(!data.profile)return <SafeAreaView style={st.safe}><StatusBar style="dark"/><View style={st.welcome}>
    <Text style={{fontSize:58,textAlign:"center"}}>🌈</Text><Text style={st.brand}>Little Learners</Text><Text style={st.heading}>Let's get learning!</Text><Text style={st.muted}>Create a student profile to organize school homework.</Text>
    <Text style={st.label}>Student's name</Text><TextInput style={st.input} value={name} onChangeText={setName} placeholder="Enter name"/>
    <Text style={st.label}>Class</Text><TextInput style={st.input} value={className} onChangeText={setClassName} placeholder="e.g. PlayGroup"/>
    <Button label="Create student profile" onPress={()=>{if(!name.trim())return Alert.alert("Name required","Enter the student's name.");const profile:Profile={name:name.trim(),className:className.trim()||"PlayGroup",createdAt:new Date().toISOString()};setData(p=>({...p,profile}));}}/>
    <Text style={st.note}>This profile is stored only on this device.</Text></View></SafeAreaView>;
  if(player)return <SafeAreaView style={st.safe}><StatusBar style="dark"/><View style={st.playerHead}><Pressable onPress={()=>setPlayer(null)}><Text style={{color:C.blue,fontWeight:"800"}}>‹ Back</Text></Pressable><Text style={st.videoTitle}>Learning time</Text></View>
    <View style={st.player}><WebView source={{uri:"https://www.youtube-nocookie.com/embed/"+player.youtubeId+"?playsinline=1&rel=0"}} javaScriptEnabled domStorageEnabled allowsFullscreenVideo style={{backgroundColor:"#000"}}/></View>
    <View style={{padding:18}}><Text style={st.heading}>{player.title}</Text><Text style={st.muted}>Use the player controls, then mark the video watched when finished.</Text><Button label="Mark as watched" onPress={()=>markDone(player)}/></View></SafeAreaView>;
  const heading=tab==="Home"?"Hello, "+data.profile.name+"! 👋":tab;
  return <SafeAreaView style={st.safe}><StatusBar style="dark"/>
    <View style={st.header}><View><Text style={st.brand}>🌈 Little Learners</Text><Text style={st.muted}>{data.profile.className}</Text></View><Text style={{fontSize:25}}>⭐</Text></View>
    <ScrollView contentContainerStyle={st.content}><Text style={st.heading}>{heading}</Text>
      {tab==="Home"&&<><Text style={st.muted}>A little learning every day makes a big difference.</Text>
        <View style={st.stats}><View style={[st.stat,{backgroundColor:C.pale}]}><Text style={{fontSize:23}}>📚</Text><Text style={st.statNum}>{latestVideos.length-completed}</Text><Text style={st.muted}>To watch</Text></View><View style={[st.stat,{backgroundColor:C.yellow}]}><Text style={{fontSize:23}}>🔁</Text><Text style={st.statNum}>{revise.length}</Text><Text style={st.muted}>To revise</Text></View></View>
        <View style={st.progress}><Text style={st.section}>Latest homework</Text><Text style={st.muted}>{latest?completed+" of "+latestVideos.length+" videos completed":"No homework imported yet"}</Text><View style={st.track}><View style={[st.fill,{width:(latestVideos.length?completed/latestVideos.length*100:0)+"%"}]}/></View></View>
        <Button label={busy?"Reading PDF…":"＋ Import homework PDF"} onPress={pickPdf}/>{latestVideos.slice(0,3).map(v=><VideoRow key={v.id} video={v} onPress={()=>openVideo(v)}/>)}</>}
      {tab==="Homework"&&<><Text style={st.muted}>Assignments are grouped by import date.</Text><Button label="＋ Import homework PDF" onPress={pickPdf}/>
        {!data.assignments.length&&<Text style={st.empty}>No homework yet. Import a school PDF to get started.</Text>}
        {data.assignments.map(a=><View key={a.id} style={st.assignment}><Text style={st.section}>{a.title}</Text><Text style={st.muted}>{a.fileName} · {new Date(a.receivedAt).toLocaleString()}</Text>
          {a.videoIds.map(id=>{const v=data.videos.find(x=>x.id===id);return v?<VideoRow key={a.id+id} video={v} onPress={()=>openVideo(v)}/>:null;})}
          {!a.videoIds.length&&<Text style={st.empty}>No YouTube links found in this PDF.</Text>}</View>)}</>}
      {tab==="All videos"&&<>{data.videos.map(v=><VideoRow key={v.id} video={v} onPress={()=>openVideo(v)}/>)}{!data.videos.length&&<Text style={st.empty}>Videos appear here after importing homework.</Text>}</>}
      {tab==="Revise"&&<><Text style={st.muted}>Videos not opened in the last seven days.</Text>{revise.map(v=><VideoRow key={v.id} video={v} onPress={()=>openVideo(v)}/>)}{!revise.length&&<Text style={st.empty}>Nothing to revise right now. Great work!</Text>}</>}
    </ScrollView>
    <View style={st.tabs}>{(["Home","Homework","All videos","Revise"] as Tab[]).map((t,i)=><Pressable key={t} style={st.tab} onPress={()=>setTab(t)}><Text style={{fontSize:18}}>{["🏠","📚","▶️","🔁"][i]}</Text><Text style={[st.tabText,tab===t&&{color:C.blue,fontWeight:"900"}]}>{t}</Text></Pressable>)}</View>
    {busy&&<View style={st.busy}><ActivityIndicator color="#fff"/><Text style={{color:"#fff",marginTop:8}}>Reading homework PDF…</Text></View>}
  </SafeAreaView>;
}
const st=StyleSheet.create({
  safe:{flex:1,backgroundColor:C.bg},center:{flex:1,justifyContent:"center",alignItems:"center"},welcome:{flex:1,justifyContent:"center",padding:25},
  brand:{fontSize:21,fontWeight:"900",color:C.ink},heading:{fontSize:25,fontWeight:"900",color:C.ink,marginTop:16,marginBottom:8},muted:{fontSize:13,color:C.muted,lineHeight:19},
  label:{fontSize:13,fontWeight:"800",color:C.ink,marginTop:18,marginBottom:7},input:{backgroundColor:"#fff",borderColor:C.line,borderWidth:1,borderRadius:13,padding:14,fontSize:16},
  button:{backgroundColor:C.blue,borderRadius:15,padding:15,alignItems:"center",marginVertical:12},buttonText:{color:"#fff",fontWeight:"900",fontSize:15},note:{fontSize:11,color:C.muted,textAlign:"center",marginTop:12},
  header:{padding:18,backgroundColor:"#fff",flexDirection:"row",justifyContent:"space-between",alignItems:"center"},content:{padding:18,paddingBottom:28},
  stats:{flexDirection:"row",gap:12,marginVertical:18},stat:{flex:1,padding:16,borderRadius:17},statNum:{fontSize:29,fontWeight:"900",color:C.ink,marginTop:7},
  progress:{backgroundColor:"#fff",borderRadius:17,padding:15,borderWidth:1,borderColor:C.line},section:{fontSize:17,fontWeight:"900",color:C.ink,marginBottom:5},
  track:{height:8,backgroundColor:"#EDF1F6",borderRadius:8,overflow:"hidden",marginTop:12},fill:{height:8,backgroundColor:"#38B878"},
  video:{flexDirection:"row",alignItems:"center",gap:12,padding:11,backgroundColor:"#fff",borderRadius:15,marginTop:10,borderWidth:1,borderColor:C.line},
  thumb:{width:64,height:55,borderRadius:11,backgroundColor:C.pale,alignItems:"center",justifyContent:"center"},videoTitle:{fontSize:14,fontWeight:"800",color:C.ink},
  assignment:{backgroundColor:"#fff",padding:14,borderRadius:17,marginTop:13,borderWidth:1,borderColor:C.line},empty:{textAlign:"center",padding:24,color:C.muted,lineHeight:21},
  tabs:{height:68,backgroundColor:"#fff",borderTopWidth:1,borderColor:C.line,flexDirection:"row",justifyContent:"space-around",alignItems:"center"},tab:{alignItems:"center",minWidth:70},
  tabText:{fontSize:10,color:C.muted,marginTop:3,fontWeight:"700"},playerHead:{height:52,backgroundColor:"#fff",paddingHorizontal:16,flexDirection:"row",alignItems:"center",justifyContent:"space-between"},
  player:{width:"100%",aspectRatio:16/9,backgroundColor:"#000"},busy:{position:"absolute",top:0,bottom:0,left:0,right:0,backgroundColor:"#17283BCC",justifyContent:"center",alignItems:"center"}
});
