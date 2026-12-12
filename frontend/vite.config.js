// © 2026 Apoorva Deep Singh. All rights reserved. HOPE is original work created by Apoorva Deep Singh.
import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import tailwind from '@tailwindcss/vite';
export default defineConfig({plugins:[react(),tailwind()],server:{port:5173,strictPort:true,proxy:{'/api':'http://localhost:3001'}},build:{target:'es2022',sourcemap:false}});
