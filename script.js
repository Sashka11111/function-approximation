const points = []
let currentMethod = ''
const ctx = document.getElementById('myScatterChart').getContext('2d')
const datasets = {
  v5: [
    { x: 0, y: 1.2 },
    { x: 2, y: 3.5 },
    { x: 4, y: 4.1 },
    { x: 6, y: 5.8 },
    { x: 8, y: 9.2 },
  ],

  v10: [
    { x: 0, y: 1 },
    { x: 1, y: 1.1 },
    { x: 2, y: 1.5 },
    { x: 3, y: 2.2 },
    { x: 4, y: 3.5 },
    { x: 5, y: 5.8 },
    { x: 6, y: 9.2 },
    { x: 7, y: 15.1 },
  ],

  v20: [
    { x: 1, y: 0.1 },
    { x: 1.5, y: 0.4 },
    { x: 2, y: 0.7 },
    { x: 2.5, y: 0.9 },
    { x: 3, y: 1.1 },
    { x: 3.5, y: 1.3 },
    { x: 4, y: 1.4 },
    { x: 4.5, y: 1.5 },
    { x: 5, y: 1.6 },
    { x: 5.5, y: 1.7 },
    { x: 6, y: 1.8 },
    { x: 6.5, y: 1.85 },
    { x: 7, y: 1.9 },
    { x: 7.5, y: 1.95 },
    { x: 8, y: 2.0 },
    { x: 8.5, y: 2.1 },
    { x: 9, y: 2.2 },
    { x: 9.5, y: 2.25 },
    { x: 10, y: 2.3 },
    { x: 10.5, y: 2.4 },
  ],
}
function loadDataset(key) {
  points.length = 0 // очищаємо масив

  const data = datasets[key]

  for (const p of data) {
    points.push(p)
  }

  renderPoints()
  updateVisualization()
  renderMetrics()
}

function renderPoints() {
  const list = document.getElementById('pointsList')
  list.innerHTML = ''

  for (const p of points) {
    const li = document.createElement('li')
    li.className = 'point-item'
    li.innerHTML = `<span class="point-x">X: <span>${p.x}</span></span> <span class="point-y">Y: <span>${p.y}</span></span>`
    list.appendChild(li)
  }
}

document.getElementById('methodSelect').onchange = (e) => {
  currentMethod = e.target.value
  updateVisualization()
  renderMetrics()
}

document.getElementById('datasetSelect').onchange = (e) => {
  loadDataset(e.target.value)
}

function updateVisualization() {
  // завжди оновлюємо точки
  myScatterChart.data.datasets[0].data = points

  // очищаємо старі лінії
  myScatterChart.data.datasets = [myScatterChart.data.datasets[0]]

  // МНК
  if (currentMethod === 'lsm') {
    const { a, b } = computeLSM(points)

    const minX = Math.min(...points.map((p) => p.x))
    const maxX = Math.max(...points.map((p) => p.x))

    myScatterChart.data.datasets.push({
      label: 'МНК',
      data: [
        { x: minX, y: a * minX + b },
        { x: maxX, y: a * maxX + b },
      ],
      type: 'line',
      borderColor: '#9d50bb',
      pointRadius: 0,
    })
  }

  // Лагранж
  if (currentMethod === 'lagrange') {
    const curve = buildLagrangeCurve(points)

    myScatterChart.data.datasets.push({
      label: 'Лагранж',
      data: curve,
      type: 'line',
      borderColor: '#00d2ff',
      pointRadius: 0,
    })
  }

  myScatterChart.update()
}

const myScatterChart = new Chart(ctx, {
  type: 'scatter', // тип: діаграма розсіювання
  data: {
    datasets: [
      {
        label: 'Мої експериментальні точки',
        data: points,
        backgroundColor: 'rgb(255, 99, 132)',
        pointRadius: 6,
        pointHoverRadius: 8,
      },
    ],
  },
  options: {
    scales: {
      x: {
        type: 'linear', // для scatter обом вісям потрібен лінійний тип шкали
        position: 'bottom',
      },
      y: {
        type: 'linear',
      },
    },
  },
})

function computeLSM(points) {
  let sumX = 0
  let sumY = 0
  let sumXY = 0
  let sumXX = 0
  let n = points.length

  for (const p of points) {
    sumX += p.x
    sumY += p.y
    sumXY += p.x * p.y
    sumXX += p.x * p.x
  }

  const a = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX)

  const b = (sumY - a * sumX) / n

  return { a, b }
}

function computeLagrange(x, points) {
  let result = 0

  for (let i = 0; i < points.length; i++) {
    let term = points[i].y

    for (let j = 0; j < points.length; j++) {
      if (j !== i) {
        term *= (x - points[j].x) / (points[i].x - points[j].x)
      }
    }

    result += term
  }

  return result
}

function buildLagrangeCurve(points, steps = 100) {
  if (points.length < 2) return []

  const minX = Math.min(...points.map((p) => p.x))
  const maxX = Math.max(...points.map((p) => p.x))

  const curve = []

  const step = (maxX - minX) / steps

  for (let i = 0; i <= steps; i++) {
    const x = minX + step * i
    const y = computeLagrange(x, points)

    curve.push({ x, y })
  }

  return curve
}

function updateLagrange() {
  if (points.length < 2) return

  const curve = buildLagrangeCurve(points)

  myScatterChart.data.datasets[2] = {
    label: 'Лагранж (інтерполяція)',
    data: curve,
    type: 'line',
    borderColor: '#00d2ff',
    borderWidth: 2,
    pointRadius: 0,
  }

  myScatterChart.update()
}

function mseLSM(points) {
  const { a, b } = computeLSM(points)

  let sum = 0

  for (const p of points) {
    const yPred = a * p.x + b
    sum += (p.y - yPred) ** 2
  }

  return sum / points.length
}

function mseLagrange(points) {
  let sum = 0

  for (const p of points) {
    const yPred = computeLagrange(p.x, points)
    sum += (p.y - yPred) ** 2
  }

  return sum / points.length
}

function r2(points, predictFn) {
  const mean = points.reduce((s, p) => s + p.y, 0) / points.length

  let ssTot = 0
  let ssRes = 0

  for (const p of points) {
    const yPred = predictFn(p.x)
    ssTot += (p.y - mean) ** 2
    ssRes += (p.y - yPred) ** 2
  }

  return 1 - ssRes / ssTot
}

function compareMethods(points) {
  const { a, b } = computeLSM(points)

  const lsmMSE = mseLSM(points)
  const lagMSE = mseLagrange(points)

  const lsmR2 = r2(points, (x) => a * x + b)
  const lagR2 = r2(points, (x) => computeLagrange(x, points))

  return {
    lsm: { mse: lsmMSE, r2: lsmR2 },
    lagrange: { mse: lagMSE, r2: lagR2 },
  }
}

function formatMetricValue(val, digits = 6) {
  if (val === undefined || isNaN(val)) return 'N/A'
  if (Math.abs(val) < 1e-5 && val !== 0) {
    return val.toExponential(4)
  }
  return val.toFixed(digits)
}

function renderMetrics() {
  if (points.length === 0) {
    document.getElementById('metrics').innerHTML = ''
    return
  }

  const res = compareMethods(points)
  
  // R2 can sometimes be negative or out of bounds for bad fits, clamp it for progress bar width
  const lsmR2Percent = Math.max(0, Math.min(100, res.lsm.r2 * 100))
  const lagR2Percent = Math.max(0, Math.min(100, res.lagrange.r2 * 100))

  // Determine winner based on MSE (lower is better) and R2 (higher is better)
  let lsmIsWinner = false
  let lagIsWinner = false

  if (res.lsm.r2 > res.lagrange.r2) {
    lsmIsWinner = true
  } else if (res.lagrange.r2 > res.lsm.r2) {
    lagIsWinner = true
  } else {
    if (res.lsm.mse < res.lagrange.mse) {
      lsmIsWinner = true
    } else if (res.lagrange.mse < res.lsm.mse) {
      lagIsWinner = true
    }
  }

  const lsmWinnerBadge = lsmIsWinner ? '<span class="badge-winner">🏆 Точніший</span>' : ''
  const lagWinnerBadge = lagIsWinner ? '<span class="badge-winner">🏆 Точніший</span>' : ''

  const lsmActiveBadge = currentMethod === 'lsm' ? '<span class="badge-active">Активний</span>' : ''
  const lagActiveBadge = currentMethod === 'lagrange' ? '<span class="badge-active">Активний</span>' : ''

  const lsmActiveCardClass = currentMethod === 'lsm' ? 'active-method' : ''
  const lagActiveCardClass = currentMethod === 'lagrange' ? 'active-method' : ''

  document.getElementById('metrics').innerHTML = `
    <div class="metrics-section">
      <h3 class="metrics-title">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="vertical-align: middle;"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>
        Порівняння методів
      </h3>
      <div class="metrics-container">
        
        <!-- LSM Card -->
        <div class="metric-card lsm-card ${lsmActiveCardClass}">
          ${lsmWinnerBadge}
          <div class="metric-card-header">
            <span class="metric-card-title">МНК (Регресія)</span>
            ${lsmActiveBadge}
          </div>
          
          <div class="metric-row">
            <div class="metric-label-container">
              <span class="metric-label">Помилка MSE</span>
              <span class="metric-value">${formatMetricValue(res.lsm.mse)}</span>
            </div>
          </div>
          
          <div class="metric-row">
            <div class="metric-label-container">
              <span class="metric-label">Коефіцієнт R²</span>
              <span class="metric-value">${formatMetricValue(res.lsm.r2, 4)} (${lsmR2Percent.toFixed(1)}%)</span>
            </div>
            <div class="progress-container">
              <div class="progress-bar" style="width: ${lsmR2Percent}%"></div>
            </div>
          </div>
        </div>

        <!-- Lagrange Card -->
        <div class="metric-card lagrange-card ${lagActiveCardClass}">
          ${lagWinnerBadge}
          <div class="metric-card-header">
            <span class="metric-card-title">Лагранж (Інтерпол.)</span>
            ${lagActiveBadge}
          </div>
          
          <div class="metric-row">
            <div class="metric-label-container">
              <span class="metric-label">Помилка MSE</span>
              <span class="metric-value">${formatMetricValue(res.lagrange.mse)}</span>
            </div>
          </div>
          
          <div class="metric-row">
            <div class="metric-label-container">
              <span class="metric-label">Коефіцієнт R²</span>
              <span class="metric-value">${formatMetricValue(res.lagrange.r2, 4)} (${lagR2Percent.toFixed(1)}%)</span>
            </div>
            <div class="progress-container">
              <div class="progress-bar" style="width: ${lagR2Percent}%"></div>
            </div>
          </div>
        </div>

      </div>
    </div>
  `
}
