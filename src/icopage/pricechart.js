import Chart from 'chart.js/auto';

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

export const setupChart = (ctx, customX = [], customY = [], customTooltip = []) => {
    if (chartInstance) {
        chartInstance.destroy();
    }

    chartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: customX,
            datasets: [{
                label: 'Price',
                data: customY,
                borderColor: '#56E39F',
                backgroundColor: '#161B22',
                fill: true,
                tension: 0.5
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { display: false },
                tooltip: {
                    mode: 'index',
                    intersect: false,
                    callbacks: {
                        label: function (context) {
                            const index = context.dataIndex;
                            if (customTooltip.length && customTooltip[index]) {
                                return customTooltip[index];
                            }
                            return `Price: ${context.parsed.y}$`;
                        }
                    }
                },
                glowLine: {
                    shadowColor: '#56E39F88',
                    shadowBlur: 32,
                    shadowOffsetX: 0,
                    shadowOffsetY: 0
                }
            },
            scales: {
                x: {
                    ticks: {
                        callback: function (value, index) {
                            return customX[index] ? `${customX[index]}` : this.getLabelForValue(value);
                        }
                    }
                },
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function (value) {
                            return "$" + value.toLocaleString();
                        }
                    }
                }


            }
        }
    });
};