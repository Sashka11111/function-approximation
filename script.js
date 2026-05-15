const points = [];

document.getElementById('btnAdd').onclick = () => {
    const x = document.getElementById('inputX').value;
    const y = document.getElementById('inputY').value;

    if (x && y) {
        points.push({ x, y });
        const li = document.createElement('li');
        li.innerText = `X: ${x}, Y: ${y}`;
        document.getElementById('pointsList').appendChild(li);
        
        document.getElementById('inputX').value = '';
        document.getElementById('inputY').value = '';
    }
};
