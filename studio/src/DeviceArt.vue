<script setup lang="ts">
defineProps<{ online: boolean }>()
</script>
<template>
  <svg class="art" viewBox="0 0 560 300" aria-hidden="true">
    <defs>
      <linearGradient id="pcb" x2=".6" y2="1">
        <stop stop-color="#297d74"/><stop offset="1" stop-color="#083e42"/>
      </linearGradient>
      <linearGradient id="silver" x2="0" y2="1">
        <stop stop-color="#e6ebee"/><stop offset=".38" stop-color="#8da6af"/>
        <stop offset=".8" stop-color="#f5f8f8"/><stop offset="1" stop-color="#718995"/>
      </linearGradient>
      <linearGradient id="chip" x2=".8" y2="1">
        <stop stop-color="#39454a"/><stop offset="1" stop-color="#152027"/>
      </linearGradient>
      <g id="pins">
        <rect v-for="i in 14" :key="i" :x="i*5.4" y="-6" width="3" height="10" fill="url(#silver)"/>
      </g>
      <g id="ic">
        <use v-for="i in 4" :key="i" href="#pins" :transform="'rotate('+i*90+' 42 42)'"/>
        <rect width="84" height="84" rx="4" fill="#061c21"/>
        <rect width="84" height="81" y="-2" rx="4" fill="url(#chip)" stroke="#607076"/>
        <circle cx="9" cy="7" r="3" fill="#657177"/>
      </g>
      <g id="part">
        <rect width="19" height="8" rx="1" fill="#cddbdd"/>
        <rect x="3" width="13" height="8" fill="#233338"/>
      </g>
    </defs>
    <g transform="translate(60 105) matrix(.99 -.24 .5 .79 0 0)">
      <rect x="0" y="15" width="352" height="197" rx="19" fill="#042f33"/>
      <rect y="9" width="352" height="197" rx="19" fill="#32695f" stroke="#abccaa"/>
      <rect width="352" height="197" rx="19" fill="url(#pcb)" stroke="#72bfb2" stroke-width="2"/>
      <g fill="none" stroke="#f5ce80" stroke-width="2.3">
        <rect v-for="i in 5" :key="i" :x="i*4.7" :y="i*4.7" :width="352-i*9.4" :height="197-i*9.4" rx="12"/>
      </g>
      <g v-for="x in [17,335]" :key="x">
        <circle v-for="y in [17,180]" :key="y" :cx="x" :cy="y" r="8" fill="#123d42" stroke="#ffdc8d" stroke-width="4"/>
      </g>
      <path v-for="i in 6" :key="i" :transform="'translate(0 '+i*4+')'" d="M33 46h32l36 36h70l45 45h86" fill="none" stroke="#79bcaa" opacity=".6"/>
      <path v-for="i in 5" :key="i" :transform="'translate('+i*4+' 0)'" d="M142 102v25l20 20h68l16-16" fill="none" stroke="#85d1b4"/>
      <g transform="translate(-19 69)">
        <rect y="3" width="66" height="53" rx="5" fill="#45606c"/>
        <rect y="-10" width="66" height="53" rx="5" fill="url(#silver)" stroke="#fff"/>
        <rect x="-3" y="-9" width="9" height="53" rx="3" fill="#b9cdd4" stroke="#fff"/>
        <path d="M18 1h13v6H18zm0 25h13v6H18z" fill="#465861"/>
      </g>
      <use href="#ic" transform="translate(95 54)"/>
      <use href="#ic" transform="translate(217 51) scale(.77)"/>
      <g fill="#a3b4b9" text-anchor="middle" font-family="monospace" font-size="8">
        <text x="137" y="90" font-size="12" font-weight="bold">ATMEL</text>
        <text x="137" y="104">AT91SAM7S</text>
        <text x="249" y="88" font-size="10">FPGA</text>
      </g>
      <g v-for="i in 5" :key="i">
        <use href="#part" :x="55" :y="49+i*15"/>
        <use href="#part" :x="188" :y="51+i*15"/>
        <use href="#part" :x="294" :y="38+i*16"/>
      </g>
      <g v-for="i in 4" :key="i">
        <rect :x="224+i*19" y="136" width="11" height="17" rx="2" fill="#d3e5dc"/>
        <rect :x="224+i*19" y="140" width="11" height="9" rx="1" :fill="online && i===1 ? '#63ff97' : i===3 ? '#faab61' : '#72938b'"/>
      </g>
      <rect x="53" y="139" width="35" height="19" rx="6" fill="url(#silver)"/>
      <text x="95" y="162" fill="#d7f2e4" font-size="12" font-weight="bold" letter-spacing="1.4" font-family="monospace">PROXMARK3</text>
      <circle v-for="i in 10" :key="i" :cx="90+i*13" cy="37" r="3" stroke="#efd49a" stroke-width="2" fill="#104343"/>
    </g>
  </svg>
</template>
