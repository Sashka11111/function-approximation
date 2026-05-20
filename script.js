const points = []
const ctx = document.getElementById('myScatterChart').getContext('2d')

document.getElementById('btnAdd').onclick = () => {
  const x = parseFloat(document.getElementById('inputX').value)
  const y = parseFloat(document.getElementById('inputY').value)

  if (!isNaN(x) && !isNaN(y)) {
    points.push({ x, y })
    myScatterChart.data.datasets[0].data = points
    myScatterChart.update()
    const li = document.createElement('li')
    li.innerText = `X: ${x}, Y: ${y}`
    document.getElementById('pointsList').appendChild(li)

    document.getElementById('inputX').value = ''
    document.getElementById('inputY').value = ''
  }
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
