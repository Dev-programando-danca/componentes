FROM nginx:latest
COPY nginx.conf /etc/nginx/nginx.conf
COPY /dist/sinergia-frontend/browser /usr/share/nginx/html