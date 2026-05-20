const points = []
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
}

function renderPoints() {
  const list = document.getElementById('pointsList')
  list.innerHTML = ''

  for (const p of points) {
    const li = document.createElement('li')
    li.innerText = `X: ${p.x}, Y: ${p.y}`
    list.appendChild(li)
  }
}

document.getElementById('methodSelect').onchange = (e) => {
  currentMethod = e.target.value
  updateVisualization()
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
