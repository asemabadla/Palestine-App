import React from 'react';

export const PalestineMapIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 100 250" className={className} xmlns="http://www.w3.org/2000/svg">
    <defs>
      <clipPath id="map-clip">
        <path d="M48.5,10.2 C45,15 42,25 40,35 C38,45 35,55 30,65 C25,75 22,85 20,95 C18,105 15,115 15,125 C15,135 18,145 20,155 C22,165 25,175 30,185 C35,195 40,205 45,215 C50,225 55,235 60,240 C65,235 70,225 75,215 C80,205 85,195 88,185 C91,175 93,165 95,155 C97,145 98,135 98,125 C98,115 97,105 95,95 C93,85 91,75 88,65 C85,55 80,45 75,35 C70,25 65,15 60,10.2 C55,5 52,5 48.5,10.2 Z" />
      </clipPath>
    </defs>
    <g clipPath="url(#map-clip)">
      {/* Black stripe */}
      <rect x="0" y="0" width="100" height="83.3" fill="#000000" />
      {/* White stripe */}
      <rect x="0" y="83.3" width="100" height="83.3" fill="#FFFFFF" />
      {/* Green stripe */}
      <rect x="0" y="166.6" width="100" height="83.4" fill="#149954" />
      {/* Red triangle */}
      <polygon points="0,0 50,125 0,250" fill="#E4312b" />
    </g>
  </svg>
);
