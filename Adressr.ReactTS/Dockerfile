FROM node:24-alpine AS build
WORKDIR /app

#Perform a clean install of dependencies
COPY package.json package-lock.json ./
run npm ci --ignore-scripts

#Copy project files.
COPY . .

#Take in the arguments from compose
ARG VITE_API_BASE_URL
ARG VITE_EXPERIENCES_PATH
ARG VITE_TASKS_PATH
ARG VITE_SKILLS_PATH
ARG VITE_PROFILE_PATH
ARG VITE_PREFERENCE_PATH
ARG VITE_MY_REGION

#Set Environment variables
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL
ENV VITE_EXPERIENCES_PATH=$VITE_EXPERIENCES_PATH
ENV VITE_TASKS_PATH=$VITE_TASKS_PATH
ENV VITE_SKILLS_PATH=$VITE_SKILLS_PATH
ENV VITE_PROFILE_PATH=$VITE_PROFILE_PATH
ENV VITE_PREFERENCE_PATH=$VITE_PREFERENCE_PATH
ENV VITE_MY_REGION=$VITE_MY_REGION

#Build
RUN npm run build

#---------------------------------------------------------------------------------------------------------------------------------
#Setup NGINX server
FROM nginx/nginx-unprivileged:alpine

#This is already done in the nginx-unpriviledged:alpine image, but putting it here to make it clear it runs as non-root user.
USER 101

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 4200