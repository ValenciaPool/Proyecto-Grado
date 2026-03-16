import { execSync } from "child_process";

const BASE_URL = process.env.TECH_TEST_BASE_URL || "http://localhost:4000";
const HEALTH_URL = `${BASE_URL}/api/v1/health`;
const METRICS_URL = `${BASE_URL}/metrics`;
const SEQ_REQUESTS = Number.parseInt(process.env.TECH_SEQ_REQUESTS || "30", 10);
const LOAD_TOTAL = Number.parseInt(process.env.TECH_LOAD_TOTAL || "120", 10);
const LOAD_CONCURRENCY = Number.parseInt(process.env.TECH_LOAD_CONCURRENCY || "12", 10);
const LOAD_ROUNDS = Math.ceil(LOAD_TOTAL / LOAD_CONCURRENCY);

const round2 = (n) => Math.round(n * 100) / 100;
const mean = (arr) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0);
const std = (arr) => {
  if (arr.length < 2) return 0;
  const m = mean(arr);
  return Math.sqrt(arr.reduce((acc, n) => acc + (n - m) ** 2, 0) / arr.length);
};
const percentile = (arr, p) => {
  if (!arr.length) return 0;
  const sorted = [...arr].sort((a, b) => a - b);
  const idx = Math.ceil((p / 100) * sorted.length) - 1;
  return sorted[Math.max(0, Math.min(idx, sorted.length - 1))];
};

async function timedRequest(url) {
  const start = performance.now();
  try {
    const res = await fetch(url);
    const elapsedMs = performance.now() - start;
    return { ok: res.ok, status: res.status, elapsedMs };
  } catch (error) {
    const elapsedMs = performance.now() - start;
    return { ok: false, status: null, elapsedMs, error: error.message };
  }
}

function printSection(title) {
  console.log("\n============================================================");
  console.log(title);
  console.log("============================================================");
}

async function runSequentialPerformanceTest() {
  const results = [];
  for (let i = 0; i < SEQ_REQUESTS; i += 1) {
    results.push(await timedRequest(HEALTH_URL));
  }
  const latencies = results.filter((r) => r.ok).map((r) => r.elapsedMs);
  const ok = results.filter((r) => r.ok).length;
  return {
    requests: SEQ_REQUESTS,
    success: ok,
    failed: SEQ_REQUESTS - ok,
    meanMs: round2(mean(latencies)),
    stdMs: round2(std(latencies)),
    minMs: round2(latencies.length ? Math.min(...latencies) : 0),
    p95Ms: round2(percentile(latencies, 95)),
    maxMs: round2(latencies.length ? Math.max(...latencies) : 0),
  };
}

async function runBasicLoadTest() {
  const latencies = [];
  let success = 0;
  let failed = 0;
  const started = performance.now();

  for (let round = 0; round < LOAD_ROUNDS; round += 1) {
    const batchSize = Math.min(LOAD_CONCURRENCY, LOAD_TOTAL - round * LOAD_CONCURRENCY);
    const batch = await Promise.all(
      Array.from({ length: batchSize }, () => timedRequest(HEALTH_URL))
    );
    for (const item of batch) {
      if (item.ok) {
        success += 1;
        latencies.push(item.elapsedMs);
      } else {
        failed += 1;
      }
    }
  }

  const totalMs = performance.now() - started;
  return {
    totalRequests: LOAD_TOTAL,
    concurrency: LOAD_CONCURRENCY,
    success,
    failed,
    durationMs: round2(totalMs),
    requestsPerSecond: round2((LOAD_TOTAL / totalMs) * 1000),
    meanMs: round2(mean(latencies)),
    stdMs: round2(std(latencies)),
    p95Ms: round2(percentile(latencies, 95)),
    maxMs: round2(latencies.length ? Math.max(...latencies) : 0),
  };
}

async function readAppMetrics() {
  try {
    const res = await fetch(METRICS_URL);
    const text = await res.text();
    const getMetric = (name) => {
      const line = text.split("\n").find((entry) => entry.startsWith(`${name} `));
      if (!line) return null;
      const value = Number.parseFloat(line.split(" ").pop());
      return Number.isNaN(value) ? null : value;
    };
    return {
      processResidentMemoryBytes: getMetric("process_resident_memory_bytes"),
      processHeapBytes: getMetric("nodejs_heap_size_used_bytes"),
      processCpuUserSeconds: getMetric("process_cpu_user_seconds_total"),
      processCpuSystemSeconds: getMetric("process_cpu_system_seconds_total"),
      httpRequestsTotal: getMetric("http_requests_total"),
    };
  } catch (error) {
    return { error: error.message };
  }
}

function readDockerStats() {
  try {
    const output = execSync(
      'docker stats --no-stream --format "{{.Name}}|{{.CPUPerc}}|{{.MemUsage}}|{{.MemPerc}}|{{.NetIO}}|{{.BlockIO}}" system_ips_backend system_ips_mongo',
      { encoding: "utf8" }
    ).trim();
    return output
      .split(/\r?\n/)
      .filter(Boolean)
      .map((line) => {
        const [name, cpu, memUsage, memPerc, netIo, blockIo] = line.split("|");
        return { name, cpu, memUsage, memPerc, netIo, blockIo };
      });
  } catch (error) {
    return [{ name: "docker-stats", cpu: "N/D", memUsage: error.message, memPerc: "N/D", netIo: "N/D", blockIo: "N/D" }];
  }
}

function formatBytes(bytes) {
  if (bytes == null) return "N/D";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 ** 2) return `${round2(bytes / 1024)} KB`;
  if (bytes < 1024 ** 3) return `${round2(bytes / 1024 ** 2)} MB`;
  return `${round2(bytes / 1024 ** 3)} GB`;
}

async function main() {
  console.log("============================================================");
  console.log("PRUEBAS TECNICAS Y METRICAS - SYSTEM IPS");
  console.log("============================================================");
  console.log(`Endpoint evaluado: ${HEALTH_URL}`);
  console.log(`Fecha: ${new Date().toISOString()}`);

  printSection("1. PRUEBA DE RENDIMIENTO SECUENCIAL");
  const sequential = await runSequentialPerformanceTest();
  console.log(`Solicitudes ejecutadas        : ${sequential.requests}`);
  console.log(`Solicitudes exitosas          : ${sequential.success}`);
  console.log(`Solicitudes fallidas          : ${sequential.failed}`);
  console.log(`Tiempo promedio de respuesta  : ${sequential.meanMs} ms`);
  console.log(`Desviacion estandar           : ${sequential.stdMs} ms`);
  console.log(`Tiempo minimo                : ${sequential.minMs} ms`);
  console.log(`Percentil 95                 : ${sequential.p95Ms} ms`);
  console.log(`Tiempo maximo                : ${sequential.maxMs} ms`);

  printSection("2. PRUEBA DE CARGA BASICA");
  const load = await runBasicLoadTest();
  console.log(`Solicitudes totales           : ${load.totalRequests}`);
  console.log(`Concurrencia                  : ${load.concurrency}`);
  console.log(`Solicitudes exitosas          : ${load.success}`);
  console.log(`Solicitudes fallidas          : ${load.failed}`);
  console.log(`Duracion total                : ${load.durationMs} ms`);
  console.log(`Throughput aproximado         : ${load.requestsPerSecond} req/s`);
  console.log(`Latencia media bajo carga     : ${load.meanMs} ms`);
  console.log(`Desviacion estandar           : ${load.stdMs} ms`);
  console.log(`Percentil 95 bajo carga       : ${load.p95Ms} ms`);
  console.log(`Latencia maxima bajo carga    : ${load.maxMs} ms`);

  printSection("3. CONSUMO DE RECURSOS");
  const metrics = await readAppMetrics();
  if (metrics.error) {
    console.log(`No fue posible leer /metrics: ${metrics.error}`);
  } else {
    console.log(`Memoria residente del proceso : ${formatBytes(metrics.processResidentMemoryBytes)}`);
    console.log(`Heap usado de Node.js         : ${formatBytes(metrics.processHeapBytes)}`);
    console.log(`CPU user acumulado            : ${round2(metrics.processCpuUserSeconds ?? 0)} s`);
    console.log(`CPU system acumulado          : ${round2(metrics.processCpuSystemSeconds ?? 0)} s`);
    console.log(`HTTP requests totales expuestos: ${metrics.httpRequestsTotal ?? "N/D"}`);
  }

  const dockerStats = readDockerStats();
  console.log("\nSnapshot docker stats:");
  for (const item of dockerStats) {
    console.log(`- ${item.name}: CPU=${item.cpu}, MEM=${item.memUsage}, MEM%=${item.memPerc}, NET=${item.netIo}, BLOCK=${item.blockIo}`);
  }

  printSection("4. DOCUMENTACION BREVE PARA EVIDENCIA");
  console.log(`Prueba de rendimiento        : ${SEQ_REQUESTS} solicitudes secuenciales al endpoint /api/v1/health.`);
  console.log(`Prueba de carga basica       : ${LOAD_TOTAL} solicitudes con concurrencia ${LOAD_CONCURRENCY}.`);
  console.log("Metricas documentadas        : tiempo promedio, desviacion estandar, percentil 95, throughput y snapshot de recursos.");
  console.log("Uso sugerido en tesis        : tomar captura de esta salida y complementar con los CSV/JSON ya generados.");
}

main().catch((error) => {
  console.error("Fallo en pruebas tecnicas:", error);
  process.exit(1);
});