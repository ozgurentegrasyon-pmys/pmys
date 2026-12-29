FROM cserma/pmys-main:0.1.0@sha256:e9c4679d06181c344a55c21bc8631522f3a8c58332c65b2589d9216da884be04 AS docker_cli

FROM python:3.12.16-slim-bookworm@sha256:1475c4f5b6bcb7d35e57661d6f5d7429ec4041275633c15f2b49350ac898276d AS agent
WORKDIR /build
ADD https://github.com/ozgurentegrasyon-pmys/pmys-agent/releases/download/v0.1.3-20/pmys-agent_0.1.3-20_amd64.deb pmys-agent_0.1.3-20_amd64.deb
RUN echo "514204596474c728f2632f5febad7c8411ceb99505e0813ff31139ff69a9c45a  pmys-agent_0.1.3-20_amd64.deb" | sha256sum -c - && chmod 0644 pmys-agent_0.1.3-20_amd64.deb

FROM python:3.12.16-slim-bookworm@sha256:1475c4f5b6bcb7d35e57661d6f5d7429ec4041275633c15f2b49350ac898276d
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 PMYS_DATA_DIR=/data
WORKDIR /app
COPY --from=docker_cli /usr/local/bin/docker /usr/local/bin/docker
COPY --from=docker_cli /usr/local/libexec/docker/cli-plugins/docker-compose /usr/local/libexec/docker/cli-plugins/docker-compose
COPY main/requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
COPY main/server/ server/
COPY main/web/ web/
COPY main/models.json LICENSE ./
COPY main/licenses/ licenses/
COPY ai/module.json modules/ai/module.json
COPY policy/module.json modules/policy/module.json
COPY aeks/module.json modules/aeks/module.json
COPY compliance/module.json modules/compliance/module.json
COPY --from=agent /build/pmys-agent_0.1.3-20_amd64.deb dist/
EXPOSE 8080
HEALTHCHECK --interval=20s --timeout=5s CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8080/health', timeout=3)"
CMD ["uvicorn", "server.app:app", "--host", "0.0.0.0", "--port", "8080", "--no-proxy-headers"]
