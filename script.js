const points = []
const ctx = document.getElementById('myScatterChart').getContext('2d')

function addPoint(x, y) {
  points.push({ x, y })
  updateVisualization()
  renderPoints()
  updateLagrange()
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

document.getElementById('btnAdd').onclick = () => {
  const x = parseFloat(document.getElementById('inputX').value)
  const y = parseFloat(document.getElementById('inputY').value)

  if (isNaN(x) || isNaN(y)) return

  addPoint(x, y)

  document.getElementById('inputX').value = ''
  document.getElementById('inputY').value = ''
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
