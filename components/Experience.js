"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { demoBody } from "./demoBody";
import { runDemoEngine } from "./demoEngine";
import { LINKS } from "../lib/links";

export default function Experience(){
  const ref = useRef(null);
  useEffect(()=>{
    if(ref.current.dataset.booted) return;
    ref.current.dataset.booted = "1";
    window.THREE = THREE;
    // links from lib/links.js (order: Insta, PixelBoost, MFC)
    const web=[LINKS.instaWebpage,LINKS.pixelWebpage,LINKS.mfcWebpage];
    const pan=[LINKS.instaPanel,LINKS.pixelPanel,LINKS.mfcPanel];
    let wi=0,pi=0;
    ref.current.querySelectorAll('a[href="PASTE-WEBPAGE-LINK-HERE"]').forEach(a=>{a.href=web[wi++]||a.href;});
    ref.current.querySelectorAll('a[href="PASTE-PANEL-LINK-HERE"]').forEach(a=>{a.href=pan[pi++]||a.href;});
    // Lenis smooth scroll + GSAP ScrollTrigger (real libraries)
    let lenis=null;
    if(!matchMedia("(prefers-reduced-motion: reduce)").matches){
      lenis = new Lenis({ lerp: 0.11, smoothWheel: true });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((t)=>lenis.raf(t*1000));
      gsap.ticker.lagSmoothing(0);
      document.querySelectorAll('a[href^="#"]').forEach(a=>{
        a.addEventListener("click",e=>{
          const id=a.getAttribute("href");
          const el=id.length>1&&document.querySelector(id);
          if(el){e.preventDefault();lenis.scrollTo(el,{offset:0,duration:1.4});}
        });
      });
    }
    gsap.registerPlugin(ScrollTrigger);
    // exact approved demo engine: splash, falcon lanes/colour, chapters,
    // stay-time, Explore split, sound, counter, team, cursor trail, dust
    runDemoEngine();
    // Real Three.js 3D falcon disc + torus rings behind exact emblem artwork
    const box=document.getElementById("emblemBox");
    const img=document.getElementById("emblemImg");
    if(box&&img){
      const cv=document.createElement("canvas");cv.id="falcon3d";box.prepend(cv);
      try{
        const renderer=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true});
        renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
        const scene=new THREE.Scene();
        const cam=new THREE.PerspectiveCamera(38,1,.1,50);cam.position.z=6;
        const tex=new THREE.TextureLoader().load(img.getAttribute("src"));
        tex.colorSpace=THREE.SRGBColorSpace;
        const disc=new THREE.Mesh(new THREE.CircleGeometry(1.55,64),
          new THREE.MeshBasicMaterial({map:tex,transparent:true,opacity:.96}));
        const ringMat=new THREE.MeshStandardMaterial({color:0xffc24d,metalness:.9,roughness:.25,emissive:0x442200});
        const ring=new THREE.Mesh(new THREE.TorusGeometry(1.72,.045,16,128),ringMat);
        const ring2=new THREE.Mesh(new THREE.TorusGeometry(1.92,.02,12,128),
          new THREE.MeshStandardMaterial({color:0xffffff,metalness:.7,roughness:.3,transparent:true,opacity:.7}));
        ring2.rotation.x=1.1;
        const nodeCols=[0xff3d8a,0x37c8ff,0xffb03a,0x2ee6a8];
        const nodes=nodeCols.map((c,i)=>{
          const n=new THREE.Mesh(new THREE.SphereGeometry(.09,20,20),
            new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.8}));
          const a=i*Math.PI/2;n.position.set(Math.cos(a)*1.72,Math.sin(a)*1.72,0);return n;
        });
        scene.add(disc,ring,ring2,...nodes);
        scene.add(new THREE.AmbientLight(0xffffff,.9));
        const pl=new THREE.PointLight(0xffc24d,18);pl.position.set(3,3,4);scene.add(pl);
        const group=new THREE.Group(); // (kept for clarity; meshes added to scene)
        let st={p:0};
        ScrollTrigger.create({start:0,end:"max",scrub:.6,
          onUpdate:self=>{st.p=self.progress;}});
        const clock=new THREE.Clock();
        (function anim(){
          requestAnimationFrame(anim);
          const t=clock.getElapsedTime();
          const r=box.clientWidth*1.32;
          if(cv.width!==Math.round(r*renderer.getPixelRatio())){
            renderer.setSize(r,r,false);
          }
          ring.rotation.z=t*.25+st.p*6.28;
          ring2.rotation.z=-t*.18-st.p*4;
          ring2.rotation.x=1.1+Math.sin(t*.6)*.15;
          disc.rotation.y=Math.sin(t*.7)*.14;
          disc.rotation.x=Math.cos(t*.55)*.07;
          const acc=getComputedStyle(document.documentElement).getPropertyValue("--accent").trim();
          if(acc)ringMat.emissive.set(acc);
          renderer.render(scene,cam);
        })();
      }catch(e){cv.remove();}
    }
  },[]);
  return <div ref={ref} dangerouslySetInnerHTML={{__html:demoBody}} />;
}
