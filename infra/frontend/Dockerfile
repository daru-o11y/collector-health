FROM nginx:alpine
COPY dist/ /usr/share/nginx/html
COPY infra/frontend/nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
