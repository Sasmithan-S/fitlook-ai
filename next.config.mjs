/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Autorise l'affichage des images stockées sur Supabase Storage.
    remotePatterns: [{ protocol: "https", hostname: "*.supabase.co" }],
  },
};
export default nextConfig;
