# Звіт до лабораторної роботи 1. Контейнеризація

| | |
|---|---|
| Студент (ПІБ) | Діалло Д. Т. |
| Група | ІПЗ-3.02 |
| GitHub | DialloDan |
| Дата | 24.11.2026 |

## Варіант

```
LOGIN=diallodan
STACK=node
DEPENDENCY=express
SINGLE_BASE=node:22
FINAL_BASE=node:22-slim
APP_PORT=5178
ENV_NAME=KPZ_DELTA
TOKEN=9048fbd5
CHANGE_FIELD=slate
MEM_LIMIT_MB=80
```

## Середовище

| | |
|---|---|
| ОС хоста | Arch Linux |
| Docker (Engine / Desktop), версія | Engine, 29.9.2-2 |
| Командний рядок (bash / PowerShell) | GitHub Codespaces |

---

## Завдання 0. Перевірка середовища

```
Client:
 Version:           29.9.2-2
 API version:       1.56
 Go version:        go1.27.3
 Git commit:        a82e528901260c8df6073311379eac65f92db204
 Built:             Thu Oct 22 00:00:00 2026
 OS/Arch:           linux/amd64
 Context:           default

Server:
 Engine:
  Version:          29.9.2-2
  API version:      1.56 (minimum version 1.40)
  Go version:       go1.27.3
  Git commit:       0367cbeb49b9d98cb0b4f51e95f7b54b4803e76c
  Built:            Thu Oct 22 00:00:00 2026
  OS/Arch:          linux/amd64
  Experimental:     false
 containerd:
  Version:          2.4.2-4
  GitCommit:        b7a25261e029d68978bbf290df0a62fc819b3c51
 runc:
  Version:          1.5.2-15
  GitCommit:        29dd3dc2b13b4123162e5fe132504bb4b15569f1
 docker-init:
  Version:          0.19.0
  GitCommit:        
```

| | OS/Arch |
|---|---|
| Client | linux/amd64 |
| Server | linux/amd64 |

**Пояснення: чому Client і Server мають саме такі значення OS/Arch?**

> Тому що в типовій конфігурації GitHub Codespaces обидві частини Docker використовують одну платформу: linux/amd64

## Завдання 1. Контейнер зсередини і ззовні

```
@DialloDan ➜ /workspaces/kpz-lab1 (main) $ docker run -d --name probe alpine:3.20 sleep 3600
3a8f4e2a75f540658d241bfdebe3858b9edad547c30fa142b2690825f57220a9
@DialloDan ➜ /workspaces/kpz-lab1 (main) $ docker exec probe ps
PID   USER     TIME  COMMAND
    1 root      0:00 sleep 3600
    7 root      0:00 ps
@DialloDan ➜ /workspaces/kpz-lab1 (main) $ docker top probe
UID                 PID                 PPID                C                   STIME               TTY                 TIME                CMD
root                16859               16835               0                   08:44               ?                   00:00:00            sleep 3600
@DialloDan ➜ /workspaces/kpz-lab1 (main) $ docker inspect -f '{{.State.Pid}}' probe
16859
@DialloDan ➜ /workspaces/kpz-lab1 (main) $ docker exec probe hostname
3a8f4e2a75f5
@DialloDan ➜ /workspaces/kpz-lab1 (main) $ docker ps --filter name=probe
CONTAINER ID   IMAGE         COMMAND        CREATED              STATUS              PORTS     NAMES
3a8f4e2a75f5   alpine:3.20   "sleep 3600"   About a minute ago   Up About a minute             probe
@DialloDan ➜ /workspaces/kpz-lab1 (main) $ docker rm -f probe
probe
```

| Джерело | PID процесу sleep |
|---|---|
| `docker exec probe ps` | 1 |
| `docker top probe` | 16859 |
| `docker inspect` | 16859 |

**Пояснення різниці номерів.**

> Через ізоляцію простору імен процесів. Якщо дивитися на PID зсередини контейнеру, то буде один номер, ззовні - інший.

**Звідки береться ім'я хоста контейнера.**

> Це перші 12 символів ідентифікатора контейнера, який генерується автоматично під час створення контейнера. Інакше можливо і вручну задавати.

## Завдання 2. Застосунок і Dockerfile

Посилання на файли: [app/](app/), [Dockerfile](Dockerfile), [.dockerignore](.dockerignore)

вивід curl http://localhost:8080/:
```
@DialloDan ➜ /workspaces/kpz-lab1 (main) $ curl http://localhost:8080/
{"token":"9048fbd5","hostname":"29005108a700"}
```

вивід docker image ls kpz-app:
```
@DialloDan ➜ /workspaces/kpz-lab1 (main) $ docker image ls kpz-app
                                                                                                  i Info →   U  In Use
IMAGE            ID             DISK USAGE   CONTENT SIZE   EXTRA
kpz-app:single   341e3802b386       1.64GB          412MB    U   
```

вивід docker history kpz-app:single:
```
@DialloDan ➜ /workspaces/kpz-lab1 (main) $ docker history kpz-app:single
IMAGE          CREATED              CREATED BY                                      SIZE      COMMENT
341e3802b386   About a minute ago   CMD ["node" "server.js"]                        0B        buildkit.dockerfile.v0
<missing>      About a minute ago   EXPOSE [5178/tcp]                               0B        buildkit.dockerfile.v0
<missing>      About a minute ago   COPY app/ . # buildkit                          12.3kB    buildkit.dockerfile.v0
<missing>      About a minute ago   RUN /bin/sh -c npm install --omit=dev # buil…   15.6MB    buildkit.dockerfile.v0
<missing>      2 minutes ago        COPY app/package*.json ./ # buildkit            12.3kB    buildkit.dockerfile.v0
<missing>      2 minutes ago        WORKDIR /app                                    8.19kB    buildkit.dockerfile.v0
<missing>      4 hours ago          CMD ["node"]                                    0B        buildkit.dockerfile.v0
<missing>      4 hours ago          ENTRYPOINT ["docker-entrypoint.sh"]             0B        buildkit.dockerfile.v0
<missing>      4 hours ago          COPY docker-entrypoint.sh /usr/local/bin/ # …   20.5kB    buildkit.dockerfile.v0
<missing>      4 hours ago          RUN /bin/sh -c set -ex   && export GNUPGHOME…   5.41MB    buildkit.dockerfile.v0
<missing>      4 hours ago          ENV YARN_VERSION=1.22.22                        0B        buildkit.dockerfile.v0
<missing>      4 hours ago          RUN /bin/sh -c ARCH= && dpkgArch="$(dpkg --p…   213MB     buildkit.dockerfile.v0
<missing>      4 hours ago          ENV NODE_VERSION=22.23.5                        0B        buildkit.dockerfile.v0
<missing>      4 hours ago          RUN /bin/sh -c groupadd --gid 1000 node   &&…   69.6kB    buildkit.dockerfile.v0
<missing>      5 hours ago          RUN /bin/sh -c set -ex;  apt-get update;  ap…   619MB     buildkit.dockerfile.v0
<missing>      6 hours ago          RUN /bin/sh -c set -eux;  apt-get update;  a…   194MB     buildkit.dockerfile.v0
<missing>      7 hours ago          RUN /bin/sh -c set -eux;  apt-get update;  a…   51.5MB    buildkit.dockerfile.v0
<missing>      36 hours ago         # debian.sh --arch 'amd64' out/ 'bookworm' '…   133MB     debuerreotype 0.17
```

**Найбільший шар: яка інструкція, з чого складається.**

> RUN npm install --omit=dev (15.6MB), складається зі встановки Express, залежностей, доп. бібліотек та node_modules з метаданими та пакетами.

## Завдання 3. Кеш збірки

Посилання: [Dockerfile.bad](Dockerfile.bad)

**Прогноз до сценарію 3.3.**

> FROM node:22 <br> WORKDIR /app <br> COPY app/package*.json ./ <br> RUN npm install --omit=dev <br> COPY app/ .

**Прогноз до сценарію 3.4.**

> FROM node:22 <br> WORKDIR /app <br> COPY app/ . <br> RUN npm install --omit=dev

| № | Кроки з кешу (CACHED) | Кроки виконано | Загальний час, с |
|---|---|---|---|
| 3.1 | | FROM node:22 <br> WORKDIR /app <br> COPY app/package*.json ./ <br> RUN npm install --omit=dev <br> COPY app/ . | 12,1 |
| 3.2 | FROM node:22 <br> WORKDIR /app <br> COPY app/package*.json ./ <br> RUN npm install --omit=dev <br> COPY app/ . | FROM node:22 <br> WORKDIR /app <br> COPY app/package*.json ./ <br> RUN npm install --omit=dev <br> COPY app/ . | 0,6 |
| 3.3 | FROM node:22 <br> WORKDIR /app <br> COPY app/package*.json ./ <br> RUN npm install --omit=dev | FROM node:22 <br> WORKDIR /app <br> COPY app/package*.json ./ <br> RUN npm install --omit=dev <br> COPY app/ . | 0,6 |
| 3.4 | WORKDIR /app | FROM node:22 <br> WORKDIR /app <br> COPY app/ . <br> RUN npm install --omit=dev | 4,9 |

<details><summary>Вивід збірок</summary>

вивід 3.1:
```
@DialloDan ➜ /workspaces/kpz-lab1 (main) $ docker build --no-cache --progress=plain -t kpz-app:single .
#0 building with "default" instance using docker driver

#1 [internal] load build definition from Dockerfile
#1 transferring dockerfile: 169B 0.1s
#1 transferring dockerfile: 173B 0.1s done
#1 DONE 0.1s

#2 [internal] load metadata for docker.io/library/node:22
#2 ...

#3 [auth] library/node:pull token for registry-1.docker.io
#3 DONE 0.0s

#2 [internal] load metadata for docker.io/library/node:22
#2 DONE 0.8s

#4 [internal] load .dockerignore
#4 transferring context: 103B 0.1s
#4 transferring context: 107B 0.1s done
#4 DONE 0.1s

#5 [internal] load build context
#5 transferring context: 152B done
#5 DONE 0.0s

#6 [1/5] FROM docker.io/library/node:22@sha256:7c400d78797d8cbe3f6bb21d2227b86af4cd24b0014cc9f62ff989cc16de988e
#6 resolve docker.io/library/node:22@sha256:7c400d78797d8cbe3f6bb21d2227b86af4cd24b0014cc9f62ff989cc16de988e 0.0s done
#6 DONE 0.0s

#7 [2/5] WORKDIR /app
#7 DONE 0.3s

#8 [3/5] COPY app/package*.json ./
#8 DONE 0.0s

#9 [4/5] RUN npm install --omit=dev
#9 9.248 
#9 9.248 added 68 packages, and audited 69 packages in 4s
#9 9.248 
#9 9.248 18 packages are looking for funding
#9 9.248   run `npm fund` for details
#9 9.249 
#9 9.249 found 0 vulnerabilities
#9 9.250 npm notice
#9 9.250 npm notice New major version of npm available! 10.9.9 -> 12.2.3
#9 9.250 npm notice Changelog: https://github.com/npm/cli/releases/tag/v12.2.3
#9 9.250 npm notice To update run: npm install -g npm@12.2.3
#9 9.250 npm notice
#9 DONE 9.6s

#10 [5/5] COPY app/ .
#10 DONE 0.1s

#11 exporting to image
#11 exporting layers
#11 exporting layers 0.5s done
#11 exporting manifest sha256:b48ef35094cc30cf18ebcd98723de8c905675b03363037c690ab7d2cf7252e5c
#11 exporting manifest sha256:b48ef35094cc30cf18ebcd98723de8c905675b03363037c690ab7d2cf7252e5c 0.0s done
#11 exporting config sha256:0ae2b060c9de6707afbc550966d2a7d907cc88ec4a66f1d26ab2e9c6a9148b3a done
#11 exporting attestation manifest sha256:17da56070fed93cf15240f5d1b7c72a0757a60b215beca20efb55a33fb92dc03 0.0s done
#11 exporting manifest list sha256:a3ef3c948ba38e42a7a6a2304f3a9b533485460908734e748f331d1a738bc7f5 done
#11 naming to docker.io/library/kpz-app:single done
#11 unpacking to docker.io/library/kpz-app:single
#11 unpacking to docker.io/library/kpz-app:single 0.5s done
#11 DONE 1.1s
```

вивід 3.2:
```
@DialloDan ➜ /workspaces/kpz-lab1 (main) $ docker build --progress=plain -t kpz-app:single .
#0 building with "default" instance using docker driver

#1 [internal] load build definition from Dockerfile
#1 transferring dockerfile: 173B done
#1 DONE 0.0s

#2 [auth] library/node:pull token for registry-1.docker.io
#2 DONE 0.0s

#3 [internal] load metadata for docker.io/library/node:22
#3 DONE 0.5s

#4 [internal] load .dockerignore
#4 transferring context: 107B done
#4 DONE 0.0s

#5 [internal] load build context
#5 transferring context: 152B done
#5 DONE 0.0s

#6 [1/5] FROM docker.io/library/node:22@sha256:7c400d78797d8cbe3f6bb21d2227b86af4cd24b0014cc9f62ff989cc16de988e
#6 resolve docker.io/library/node:22@sha256:7c400d78797d8cbe3f6bb21d2227b86af4cd24b0014cc9f62ff989cc16de988e 0.0s done
#6 DONE 0.0s

#7 [4/5] RUN npm install --omit=dev
#7 CACHED

#8 [2/5] WORKDIR /app
#8 CACHED

#9 [3/5] COPY app/package*.json ./
#9 CACHED

#10 [5/5] COPY app/ .
#10 CACHED

#11 exporting to image
#11 exporting layers done
#11 exporting manifest sha256:b48ef35094cc30cf18ebcd98723de8c905675b03363037c690ab7d2cf7252e5c done
#11 exporting config sha256:0ae2b060c9de6707afbc550966d2a7d907cc88ec4a66f1d26ab2e9c6a9148b3a done
#11 exporting attestation manifest sha256:f466eb9ac28e2d81957a705bf7d82778998b258e27d946ca74069fcdbad6c9d7 0.0s done
#11 exporting manifest list sha256:b670b558d53c35c6c26761df4c04d0b9d33238fa5f901d8ce0fc7f8def660f60 0.0s done
#11 naming to docker.io/library/kpz-app:single done
#11 unpacking to docker.io/library/kpz-app:single done
#11 DONE 0.1s
```

вивід 3.3:
```
@DialloDan ➜ /workspaces/kpz-lab1 (main) $ docker build --progress=plain -t kpz-app:single .
#0 building with "default" instance using docker driver

#1 [internal] load build definition from Dockerfile
#1 transferring dockerfile: 173B done
#1 DONE 0.0s

#2 [auth] library/node:pull token for registry-1.docker.io
#2 DONE 0.0s

#3 [internal] load metadata for docker.io/library/node:22
#3 DONE 0.5s

#4 [internal] load .dockerignore
#4 transferring context: 107B done
#4 DONE 0.0s

#5 [internal] load build context
#5 transferring context: 511B done
#5 DONE 0.0s

#6 [1/5] FROM docker.io/library/node:22@sha256:7c400d78797d8cbe3f6bb21d2227b86af4cd24b0014cc9f62ff989cc16de988e
#6 resolve docker.io/library/node:22@sha256:7c400d78797d8cbe3f6bb21d2227b86af4cd24b0014cc9f62ff989cc16de988e 0.0s done
#6 DONE 0.0s

#7 [2/5] WORKDIR /app
#7 CACHED

#8 [3/5] COPY app/package*.json ./
#8 CACHED

#9 [4/5] RUN npm install --omit=dev
#9 CACHED

#10 [5/5] COPY app/ .
#10 DONE 0.0s

#11 exporting to image
#11 exporting layers 0.1s done
#11 exporting manifest sha256:029cf1e0858dcc2662084cce06eea8120cb28e4f336c1371724ca6b79b79f4fa 0.0s done
#11 exporting config sha256:72146f57878afe6fda32a5ce8d378ba2463be73e03858e5af518f8d72a5a4a70 done
#11 exporting attestation manifest sha256:1f5d5114cc80cd4d38051c2410f300e59754cca2fceb718be8ad28caabf0eb14 0.0s done
#11 exporting manifest list sha256:9458a9138158e21b68f82cdb33832cf795afc7c403dc2053f30a994725ca9c89 done
#11 naming to docker.io/library/kpz-app:single done
#11 unpacking to docker.io/library/kpz-app:single 0.0s done
#11 DONE 0.1s
```

вивід 3.4 (друга збірка):
```
@DialloDan ➜ /workspaces/kpz-lab1 (main) $ docker build --progress=plain -f Dockerfile.bad -t kpz-app:bad .
#0 building with "default" instance using docker driver

#1 [internal] load build definition from Dockerfile.bad
#1 transferring dockerfile: 148B done
#1 DONE 0.0s

#2 [internal] load metadata for docker.io/library/node:22
#2 DONE 0.3s

#3 [internal] load .dockerignore
#3 transferring context: 107B done
#3 DONE 0.0s

#4 [1/4] FROM docker.io/library/node:22@sha256:7c400d78797d8cbe3f6bb21d2227b86af4cd24b0014cc9f62ff989cc16de988e
#4 resolve docker.io/library/node:22@sha256:7c400d78797d8cbe3f6bb21d2227b86af4cd24b0014cc9f62ff989cc16de988e 0.0s done
#4 DONE 0.0s

#5 [internal] load build context
#5 transferring context: 512B done
#5 DONE 0.0s

#6 [2/4] WORKDIR /app
#6 CACHED

#7 [3/4] COPY app/ .
#7 DONE 0.0s

#8 [4/4] RUN npm install --omit=dev
#8 3.568 
#8 3.568 added 68 packages, and audited 69 packages in 3s
#8 3.568 
#8 3.568 18 packages are looking for funding
#8 3.568   run `npm fund` for details
#8 3.570 npm notice
#8 3.570 npm notice New major version of npm available! 10.9.9 -> 12.2.3
#8 3.570 npm notice Changelog: https://github.com/npm/cli/releases/tag/v12.2.3
#8 3.570 npm notice To update run: npm install -g npm@12.2.3
#8 3.570 npm notice
#8 3.570 
#8 3.570 found 0 vulnerabilities
#8 DONE 3.9s

#9 exporting to image
#9 exporting layers
#9 exporting layers 0.3s done
#9 exporting manifest sha256:4014e57ddd8748788c5cff80c3937f4e8dcf6dafdd6a5a51c70e4ca0d1d7de24 0.0s done
#9 exporting config sha256:eadab34d916981ab882373fee82ad70b1e1b639307833e565094bacf29ea5116 done
#9 exporting attestation manifest sha256:c56f247fbeb7c9253457d7a65a90ad9f077c1e5e5114f8679589831730f50011 0.0s done
#9 exporting manifest list sha256:3e4c09404300a673bb04cec00d7e72d78db9d897f37303553c8b5b98a474c45b done
#9 naming to docker.io/library/kpz-app:bad done
#9 unpacking to docker.io/library/kpz-app:bad
#9 unpacking to docker.io/library/kpz-app:bad 0.3s done
#9 DONE 0.7s
```

</details>

**Порівняння прогнозу з результатом. Чим пояснюється різниця 3.3 і 3.4.**

> Прогноз відповідає результату. Якщо файл, задіяний в інструкції COPY, змінюється, Docker анулює кеш для цього шару та всіх наступних інструкцій. 3.3 COPY зі змінами після RUN, 3.4 COPY зі змінами до RUN.

## Завдання 4. Багатоетапна збірка

Посилання: [Dockerfile.multi](Dockerfile.multi)

вивід curl для kpz-app:multi:
```
@DialloDan ➜ /workspaces/kpz-lab1 (main) $ curl http://localhost:8080/
{"token":"9048fbd5","hostname":"4d9df428c6e1"}
```

вивід docker image ls kpz-app:
```
@DialloDan ➜ /workspaces/kpz-lab1 (main) $ docker image ls kpz-app
                                                                                             i Info →   U  In Use
IMAGE            ID             DISK USAGE   CONTENT SIZE   EXTRA
kpz-app:bad      3e4c09404300       1.64GB          412MB        
kpz-app:multi    4e7c2d9d0c8a        332MB         80.6MB        
kpz-app:single   9458a9138158       1.64GB          412MB
```

вивід docker history kpz-app:multi:
```
@DialloDan ➜ /workspaces/kpz-lab1 (main) $ docker history kpz-app:multi
IMAGE          CREATED              CREATED BY                                      SIZE      COMMENT
4e7c2d9d0c8a   About a minute ago   CMD ["node" "server.js"]                        0B        buildkit.dockerfile.v0
<missing>      About a minute ago   EXPOSE [5178/tcp]                               0B        buildkit.dockerfile.v0
<missing>      About a minute ago   COPY /app /app # buildkit                       4.63MB    buildkit.dockerfile.v0
<missing>      About a minute ago   WORKDIR /app                                    8.19kB    buildkit.dockerfile.v0
<missing>      5 days ago           CMD ["node"]                                    0B        buildkit.dockerfile.v0
<missing>      5 days ago           ENTRYPOINT ["docker-entrypoint.sh"]             0B        buildkit.dockerfile.v0
<missing>      5 days ago           COPY docker-entrypoint.sh /usr/local/bin/ # …   20.5kB    buildkit.dockerfile.v0
<missing>      5 days ago           RUN /bin/sh -c set -ex   && savedAptMark="$(…   7.33MB    buildkit.dockerfile.v0
<missing>      5 days ago           ENV YARN_VERSION=1.22.22                        0B        buildkit.dockerfile.v0
<missing>      5 days ago           RUN /bin/sh -c ARCH= OPENSSL_ARCH= && dpkgAr…   154MB     buildkit.dockerfile.v0
<missing>      5 days ago           ENV NODE_VERSION=22.23.5                        0B        buildkit.dockerfile.v0
<missing>      5 days ago           RUN /bin/sh -c groupadd --gid 1000 node   &&…   69.6kB    buildkit.dockerfile.v0
<missing>      6 days ago           # debian.sh --arch 'amd64' out/ 'bookworm' '…   85.3MB    debuerreotype 0.17
```

| Образ | Базовий образ | Розмір |
|---|---|---|
| single | node:22 | 412MB |
| multi | node:22-slim | 80.6MB |

**Що є в single і відсутнє в multi (кожен пункт з підтвердженням).**

| № | Що | Як перевірено |
|---|---|---|
| 1 | COPY app/package*.json ./ # buildkit | docker history kpz-app:single |
| 2 | RUN /bin/sh -c npm install --omit=dev # buil… | docker history kpz-app:single |
| 3 | COPY app/ . # buildkit | docker history kpz-app:single |

## Завдання 5. Ліміт пам'яті

Ліміт: 80 МБ

| N, МБ | Код завершення |
|---|---|
| ліміт / 2 = 40 | 0 |
| ліміт × 2 = 160 | 137 |

вивід docker inspect для контейнера oom:
```
@DialloDan ➜ /workspaces/kpz-lab1 (main) $ docker inspect -f 'OOMKilled={{.State.OOMKilled}} Exit={{.State.ExitCode}}' oom
OOMKilled=true Exit=137
```

Пошук максимального N:

| Спроба | N, МБ | Код завершення |
|---|---|---|
| 1 | 80 | 137 |
| 2 | 60 | 0 |
| 3 | 70 | 0 |
| 4 | 75 | 0 |
| 5 | 78 | 137 |
| 6 | 77 | 137 |
| 7 | 76 | 137 |

Максимальне N, що завершується з кодом 0: 75 МБ

**Що означає код завершення і як його отримано.**

> Вказує на результат виконання контейнера. Його можливо отримати за допомогою: echo $?, або через назву контейнера через docker inspect.

**Чому максимальне N менше за ліміт, на що витрачається різниця.**

> Інтерпретатор Python та інше використовує ресурси теж.

## Завдання 6. PID 1 і сигнали

**Прогноз часу зупинки.**

| Конфігурація | Прогноз, с |
|---|---|
| А. exec-форма | 3 |
| Б. через shell | 10 |
| В. з `--init` | 1 |

| Конфігурація | Дерево процесів (`docker top`) | Час зупинки, с | Код завершення |
|---|---|---|---|
| А | 1 node server.js | 10,155 | 137 |
| Б | 1 sh -c node server.js <br> 2 node server.js | 10,178 | 137 |
| В | 1 /sbin/docker-init -- docker-entrypoint.sh node server.js <br> 2 node server.js | 0,15 | 143 |

**Пояснення результату А.**

> Node.js є процесом PID 1. Він отримав SIGTERM, але не завершився коректно протягом тайм-ауту Docker. Після 10 секунд Docker надіслав SIGKILL. Код завершення — 137.

**Пояснення результату Б.**

> PID 1 є оболонка sh, яка запускає Node.js як дочірній процес. SIGTERM отримала оболонка, але не передала його Node.js. Через 10 секунд Docker надіслав SIGKILL. Код завершення — 137.

**Пояснення результату В.**

> PID 1 є init-процес docker-init, який передав SIGTERM дочірньому процесу Node.js. Node.js завершився коректно, після чого завершився init. Час зупинки становив 0,15 секунди, код завершення — 143 (SIGTERM).

## Завдання 7. Публікація в registry

| | |
|---|---|
| Коміт | b68444d |
| Образ | `ghcr.io/diallodan/kpz-app:b68444d` |
| Дайджест | sha256:4e7c2d9d0c8a6848cfaf3a66873e4394074c2131664a633efaf083dc0467bbb4 |
| Посилання на пакет | https://github.com/users/DialloDan/packages/container/package/kpz-app |

вивід docker push:
```
@DialloDan ➜ /workspaces/kpz-lab1 (main) $ docker push ghcr.io/diallodan/kpz-app:$TAG
The push refers to repository [ghcr.io/diallodan/kpz-app]
a91b0b7a8766: Pushed 
44136fa355b3: Pushed 
da25ca570347: Pushed 
b1dd3d113aab: Pushed 
39c6e77e2b8a: Pushed 
f1ba352bd2d9: Pushed 
6ab344e3c845: Pushed 
29ce0edf0cb8: Pushed 
8d7be0ccfeeb: Pushed 
b68444d: digest: sha256:4e7c2d9d0c8a6848cfaf3a66873e4394074c2131664a633efaf083dc0467bbb4 size: 856
```

| Публікація `demo` | Дайджест |
|---|---|
| перша | sha256:4e7c2d9d0c8a6848cfaf3a66873e4394074c2131664a633efaf083dc0467bbb4 |
| друга | sha256:26b7a8318737a8e8672c99ed87808aca29de86f7769513d3c37e236fe2af091a |

вивід docker pull за першим дайджестом:
```
@DialloDan ➜ /workspaces/kpz-lab1 (main) $ docker push ghcr.io/diallodan/kpz-app:demo
The push refers to repository [ghcr.io/diallodan/kpz-app]
a91b0b7a8766: Layer already exists 
da25ca570347: Already exists 
44136fa355b3: Already exists 
b1dd3d113aab: Layer already exists 
f1ba352bd2d9: Layer already exists 
6ab344e3c845: Layer already exists 
8d7be0ccfeeb: Layer already exists 
39c6e77e2b8a: Layer already exists 
29ce0edf0cb8: Layer already exists 
demo: digest: sha256:4e7c2d9d0c8a6848cfaf3a66873e4394074c2131664a633efaf083dc0467bbb4 size: 856
```

**Що отримає користувач за тегом demo і чому таке розгортання не відтворюване.**

> Він отримає версію образу, на яку тег demo вказує на момент завантаження. Після повторної публікації образу з тим самим тегом demo посилання починає вказувати на нову версію.

---

## Декларація використання ШІ

| Завдання | ШІ використовувався (так / ні) | Інструмент | Для чого |
|---|---|---|---|
| 0–1 | ні | | |
| 2 | ні | | |
| 3 | ні | | |
| 4 | ні | | |
| 5 | ні | | |
| 6 | ні | | |
| 7 | так | ChatGPT | Розібратися в інтерфейсі Github |
| Текст звіту | | | |
