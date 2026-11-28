import React,{useState} from 'react';
export default function ThemeToggle(){
 const [dark,setDark]=useState(document.documentElement.classList.contains('dark'));
 const flip=()=>{const d=document.documentElement.classList.toggle('dark');localStorage.setItem('theme',d?'dark':'light');setDark(d)};
 return <button className="toggle" onClick={flip}>{dark?'☀ Light':'☾ Dark'}</button>}
