import {mkdirSync,cpSync,existsSync} from "node:fs";
mkdirSync("dist",{recursive:true});
for(const p of ["index.html","favicon.svg","manifest.webmanifest","robots.txt","sitemap.xml","src","data","public",".well-known"]) if(existsSync(p)) cpSync(p,"dist/"+p,{recursive:true});
console.log("build OK em dist/");
