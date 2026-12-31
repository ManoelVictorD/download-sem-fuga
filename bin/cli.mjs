#!/usr/bin/env node
import {analisar} from "../src/core.js";
const nome=process.argv[2]||""; const pasta=process.argv[3]||"downloads";
const r=analisar({nome,pasta}); console.log(JSON.stringify(r,null,2));
process.exit(r.nível==="risco"?2:0);
