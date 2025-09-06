'use strict';
var canvas, context;

function clearCanvas(){
    context.fillStyle = 'rgba(0,0,0,1)';
    context.fillRect(0,0, canvas.width, canvas.height);
}

function distPoints(x1, y1, x2, y2){
    return Math.sqrt(Math.pow(x1 - x2, 2) + Math.pow(y1 - y2, 2))
}

function drawPoint(x, y, color, radio=2){
    context.save();
    context.beginPath();
    context.fillStyle = color;
    context.arc(x, y, radio, 0, Math.PI*2);
    context.fill();
    context.restore();
}

function toRadian(angle){
    return angle * Math.PI / 180.0;
}

function toDegree(radian){
    return radian * 180.0 / Math.PI;
}

function lineTest(){
    var x = 10,
        y, 
        m, 
        b;
    
    // y = mx + b
    for(x=1; x<=100; x++){
        b = x * 1.5;
        m = parseInt(b / 2);
        y = m * x + b;
        drawPoint(x, y);
        console.log(x, y);
    }
}

class Polygon{
    constructor(x, y, radio, vert){
        this.x = x;
        this.y = y;
        this.radio = radio;
        this.vert = vert;
        this.vertices = [];
        if(this.vert % 2)
            this.ang = Math.PI * 1.5;
        else
            this.ang = Math.PI / vert;
    }
    
    draw(){
        var toX,
            toY,
            i,
            deltaAng = Math.PI * 2 / this.vert;
        
        context.save();
        context.beginPath();
        context.lineCap = 'round';
        context.strokeStyle = '#FFFFFF';
        context.lineWidth = 2;
        for(i=1; i<=this.vert+1; i++){
            toX = this.x + Math.cos(this.ang) * this.radio;
            toY = this.y + Math.sin(this.ang) * this.radio;
            
            this.ang += deltaAng;
            
            this.vertices.push([toX, toY]);
            
            if(i==1) {
                context.moveTo(toX, toY);
            } else {
                context.lineTo(toX, toY);
            }
        }
        context.stroke();
        context.restore();
        
        for(i of this.vertices){
            drawPoint(i[0], i[1], 'yellow', 4);
        }
    }
    
    nearVert(x, y){
        var dvtp = 0xFFFFFFFF,
            d, 
            arr;
            
        arr = _.sortBy(this.vertices, function(v){ 
            d = distPoints(v[0], v[1], x, y);
            if( d < dvtp ) dvtp = d;
            return d;
        });
        
        return [arr[0], d]
    }
    
    pointInside(x, y){
        var tmp, 
            v1,
            a,                                      // Distancia de punto a vertice mas cercano
            b = distPoints(this.x, this.y, x, y),   // Distancia de punto a centro de shape
            c = this.radio,                         // Distancia de centro a vertice (radio)
            b1,
            alfa,
            beta,
            gamma,
            pow = Math.pow;
        
        if(b < this.radio){
            // Vertice mas cercano al punto y la distancia correspondiente
            tmp = this.nearVert(x, y);
            v1 = tmp[0];
            a = tmp[1];
            
            // Aplicamos el Teorema del coseno, para calcular el angulo formado por el vertice (v1), 
            // el centro de la figura y el punto
            alfa = (pow(c, 2) - pow(a, 2) - pow(b, 2)) / (2 * a * b);
            // Amplitud de los angulos VerticeN, VerticeN+1 y G, con centro en VerticeN+1
            beta = toRadian((180 - (360.0 / this.vert)) / 2);
            gamma = Math.PI - alfa - beta;
            
            b1 = c / gamma * beta
            
            console.log(a, b, c, toDegree(alfa), toDegree(beta), toDegree(gamma), toDegree(b1));
        }
                        
        return false;
    }
}

$(function(){
    canvas = document.getElementsByTagName('canvas')[0];
    context = canvas.getContext('2d');
    
    var polygon = new Polygon(canvas.width / 2, canvas.height / 2, 100, 3);
    
    $('canvas').click(function(event){
        if(polygon.pointInside(event.offsetX, event.offsetY))
            drawPoint(event.offsetX, event.offsetY, 'red');
        else
            drawPoint(event.offsetX, event.offsetY, 'green');
    });
    
    clearCanvas();
    
    polygon.draw();
});
