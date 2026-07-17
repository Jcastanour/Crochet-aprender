/* ============================================================
   config.js — Claves de Supabase (guardado en la nube)
   ------------------------------------------------------------
   Pega aquí los datos de TU proyecto Supabase:
     Supabase → Project Settings → API
       • Project URL          -> url
       • Project API keys: "anon public" -> anon

   Si dejas esto vacío, la página funciona igual, pero el progreso
   solo se guarda en ESTE dispositivo (sin sincronizar).
   La clave "anon" es pública por diseño (protegida por RLS): no hay
   problema en que quede visible en el sitio.
   ============================================================ */

window.SUPA = {
  url:  "https://rgdeqvnvqqkbuseypdcm.supabase.co",     // base del proyecto (sin /rest/v1/)
  anon: "sb_publishable_HueBkrZaLBkjMxlVGX-n8A_JuNeH9bq" // publishable key (segura para el navegador)
};
