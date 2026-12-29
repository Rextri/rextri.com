# Web pública. Solo se publica lo que se copia aquí: server/ y docs/ quedan fuera.
# Si agregas una carpeta o un archivo público en la raíz, añádelo a esta lista.
FROM nginx:alpine
WORKDIR /usr/share/nginx/html
COPY index.html robots.txt sitemap.xml ./
COPY assets ./assets
COPY pages ./pages
COPY blog ./blog
