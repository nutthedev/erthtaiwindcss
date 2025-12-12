import Chart from 'chart.js/auto';
import ChartDataLabels from 'chartjs-plugin-datalabels';

Chart.register(ChartDataLabels);

let chartInstance = null;

Chart.register({
  id: 'glowLine',
  beforeDatasetDraw(chart, args, options) {
    const { ctx } = chart;
    const dataset = chart.data.datasets[args.index];
    if (dataset.borderColor) {
      ctx.save();
      ctx.shadowColor = options.shadowColor || dataset.borderColor;
      ctx.shadowBlur = options.shadowBlur || 10;
      ctx.shadowOffsetX = options.shadowOffsetX || 0;
      ctx.shadowOffsetY = options.shadowOffsetY || 0;
    }
  },
  afterDatasetDraw(chart) {
    chart.ctx.restore();
  }
});

export const setupChart = (ctx) => {
  if (chartInstance) chartInstance.destroy();

  chartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels: [ 'Tier 0', 'Tier 1', 'Tier 2', 'Tier 3', 'Tier 4', 'Hard Cap'],
      datasets: [{
        label: 'Price per ERTH ($)',
        data: [ 0.010, 0.012, 0.015, 0.020, 0.025, 0.03 ],
        borderColor: '#56E39F',
        backgroundColor: '#161B22',
        fill: true,
        tension: 0.3,
        pointRadius: 4,
        pointBackgroundColor: '#56E39F',
        pointBorderColor: '#0b0d10',
        pointBorderWidth: 2
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { display: false },
        tooltip: { enabled: false },
        datalabels: {
          align: 'top',
          anchor: 'end',
          color: '#56E39F',
          font: { weight: 'bold', size: 12 },
          formatter: (value) => `$${value.toFixed(3)}`
        },
        glowLine: {
          shadowColor: '#56E39F88',
          shadowBlur: 24,
          shadowOffsetX: 0,
          shadowOffsetY: 0
        }
      },
      scales: {
        y: {
          min: 0.010,
          max: 0.035,
          ticks: {
            color: '#cbd5e1',
            callback: v => `$${v.toFixed(3)}`
          },
          grid: { color: 'rgba(148,163,184,0.1)' }
        },
        x: {
          ticks: { color: '#cbd5e1' },
          grid: { color: 'rgba(148,163,184,0.1)' }
        }
      }
    }
  });
}