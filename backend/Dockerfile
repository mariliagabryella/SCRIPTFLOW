FROM node:20-slim

# build-essential necessário para node-pty compilar módulos nativos C++
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    python3 python3-pip python-is-python3 \
    make g++ \
    bash curl \
    poppler-utils \
    ghostscript \
    qpdf \
    libreoffice \
    pandoc \
    imagemagick \
    ffmpeg \
    && pip3 install --break-system-packages python-docx openpyxl \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Instala dependências Node (--build-from-source para node-pty)
COPY package*.json ./
RUN npm install --build-from-source

# Copia o resto do código
COPY . .

# Cria a pasta de scripts se não existir
RUN mkdir -p /app/scripts

EXPOSE 3001

CMD ["node", "server.js"]