// ===== 3D 背景渲染系统 =====
class Background3D {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        
        // 透视参数
        this.vanishingPoint = {
            x: canvas.width / 2,
            y: canvas.height / 2
        };
        
        // 动画参数
        this.gridOffset = 0;
        this.particleOffset = 0;
        this.time = 0;
        
        // 深度层次
        this.depthLayers = [
            { z: 0.3, opacity: 0.03, color: '#4A90E2' },  // 最远层
            { z: 0.5, opacity: 0.05, color: '#5CA0F2' },  // 中间层
            { z: 0.7, opacity: 0.08, color: '#7CB5FF' },  // 近层
        ];
        
        // 粒子系统
        this.particles = this.initParticles(30);
        
        // 地板网格
        this.floorGridSize = 60;
        this.floorDepth = 400;
    }

    /**
     * 初始化粒子
     */
    initParticles(count) {
        const particles = [];
        for (let i = 0; i < count; i++) {
            particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                z: Math.random() * 0.7 + 0.3,
                size: Math.random() * 2 + 1,
                speedX: (Math.random() - 0.5) * 0.3,
                speedY: (Math.random() - 0.5) * 0.3,
                opacity: Math.random() * 0.5 + 0.3
            });
        }
        return particles;
    }

    /**
     * 绘制完整的3D背景
     */
    draw() {
        this.time += 0.01;
        
        // 1. 绘制渐变天空背景
        this.drawSkyGradient();
        
        // 2. 绘制深度层次网格
        this.drawDepthLayers();
        
        // 3. 绘制透视地板网格
        this.drawPerspectiveFloor();
        
        // 4. 绘制3D立方体网格
        this.draw3DGrid();
        
        // 5. 绘制深度粒子
        this.drawDepthParticles();
        
        // 6. 绘制边缘渐变（加强纵深感）
        this.drawVignette();
        
        // 更新动画
        this.gridOffset += 0.5;
        if (this.gridOffset >= this.floorGridSize) {
            this.gridOffset = 0;
        }
    }

    /**
     * 绘制渐变天空背景
     */
    drawSkyGradient() {
        // 从上到下的渐变（深空 -> 浅空）
        const gradient = this.ctx.createLinearGradient(
            0, 0,
            0, this.canvas.height
        );
        
        gradient.addColorStop(0, '#0a0e27');    // 深蓝黑
        gradient.addColorStop(0.5, '#1a1f3a');  // 中蓝
        gradient.addColorStop(1, '#2a2f4a');    // 浅蓝
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    /**
     * 绘制深度层次（多层网格，模拟不同距离）
     */
    drawDepthLayers() {
        this.depthLayers.forEach(layer => {
            const gridSize = 80 * layer.z;
            const lineWidth = 0.5 + layer.z;
            
            this.ctx.strokeStyle = `rgba(100, 150, 255, ${layer.opacity})`;
            this.ctx.lineWidth = lineWidth;
            
            // 垂直线
            for (let x = 0; x < this.canvas.width; x += gridSize) {
                this.ctx.beginPath();
                this.ctx.moveTo(x, 0);
                this.ctx.lineTo(x, this.canvas.height);
                this.ctx.stroke();
            }
            
            // 水平线
            for (let y = 0; y < this.canvas.height; y += gridSize) {
                this.ctx.beginPath();
                this.ctx.moveTo(0, y);
                this.ctx.lineTo(this.canvas.width, y);
                this.ctx.stroke();
            }
        });
    }

    /**
     * 绘制透视地板网格（消失点透视）
     */
    drawPerspectiveFloor() {
        const floorY = this.canvas.height * 0.85; // 地板位置（底部）
        const gridSize = this.floorGridSize;
        const depth = this.floorDepth;
        
        this.ctx.save();
        this.ctx.globalAlpha = 0.15;
        
        // 计算透视变换
        const vanishY = this.canvas.height * 0.3; // 消失点Y坐标
        
        // 绘制纵深网格线（向消失点汇聚）
        const gridCount = 20;
        for (let i = -gridCount; i <= gridCount; i++) {
            const startX = this.canvas.width / 2 + i * gridSize;
            
            this.ctx.strokeStyle = `rgba(100, 180, 255, ${0.3 - Math.abs(i) * 0.01})`;
            this.ctx.lineWidth = 1;
            
            this.ctx.beginPath();
            this.ctx.moveTo(startX, floorY);
            this.ctx.lineTo(this.vanishingPoint.x, vanishY);
            this.ctx.stroke();
        }
        
        // 绘制横向网格线（透视缩放）
        for (let d = 0; d < depth; d += gridSize) {
            const ratio = 1 - d / depth; // 距离比例
            const y = floorY - (floorY - vanishY) * (1 - ratio);
            const width = this.canvas.width * ratio;
            const x1 = this.canvas.width / 2 - width / 2;
            const x2 = this.canvas.width / 2 + width / 2;
            
            this.ctx.strokeStyle = `rgba(100, 180, 255, ${ratio * 0.2})`;
            this.ctx.lineWidth = ratio * 1.5;
            
            this.ctx.beginPath();
            this.ctx.moveTo(x1, y);
            this.ctx.lineTo(x2, y);
            this.ctx.stroke();
        }
        
        this.ctx.restore();
    }

    /**
     * 绘制3D立方体网格（增强空间感）
     */
    draw3DGrid() {
        const gridSpacing = 100;
        const cubeSize = 40;
        
        this.ctx.save();
        this.ctx.globalAlpha = 0.06;
        this.ctx.strokeStyle = '#6A9FE8';
        this.ctx.lineWidth = 1;
        
        // 绘制立方体框架
        for (let x = gridSpacing; x < this.canvas.width; x += gridSpacing) {
            for (let y = gridSpacing; y < this.canvas.height - 100; y += gridSpacing) {
                // 计算深度影响
                const distFromCenter = Math.sqrt(
                    Math.pow(x - this.canvas.width / 2, 2) +
                    Math.pow(y - this.canvas.height / 2, 2)
                );
                const maxDist = Math.sqrt(
                    Math.pow(this.canvas.width / 2, 2) +
                    Math.pow(this.canvas.height / 2, 2)
                );
                const depthFactor = 1 - (distFromCenter / maxDist) * 0.5;
                
                this.drawWireframeCube(x, y, cubeSize * depthFactor);
            }
        }
        
        this.ctx.restore();
    }

    /**
     * 绘制线框立方体
     */
    drawWireframeCube(x, y, size) {
        const s = size / 2;
        const offset = size * 0.3; // 3D偏移量
        
        // 前面
        this.ctx.strokeRect(x - s, y - s, size, size);
        
        // 后面（透视缩小）
        const backSize = size * 0.8;
        const bs = backSize / 2;
        this.ctx.strokeRect(x - bs + offset, y - bs - offset, backSize, backSize);
        
        // 连接线（前后）
        this.ctx.beginPath();
        this.ctx.moveTo(x - s, y - s);
        this.ctx.lineTo(x - bs + offset, y - bs - offset);
        this.ctx.stroke();
        
        this.ctx.beginPath();
        this.ctx.moveTo(x + s, y - s);
        this.ctx.lineTo(x + bs + offset, y - bs - offset);
        this.ctx.stroke();
        
        this.ctx.beginPath();
        this.ctx.moveTo(x - s, y + s);
        this.ctx.lineTo(x - bs + offset, y + bs - offset);
        this.ctx.stroke();
        
        this.ctx.beginPath();
        this.ctx.moveTo(x + s, y + s);
        this.ctx.lineTo(x + bs + offset, y + bs - offset);
        this.ctx.stroke();
    }

    /**
     * 绘制深度粒子（模拟空间尘埃）
     */
    drawDepthParticles() {
        this.particles.forEach(particle => {
            // 更新位置
            particle.x += particle.speedX;
            particle.y += particle.speedY;
            
            // 边界回绕
            if (particle.x < 0) particle.x = this.canvas.width;
            if (particle.x > this.canvas.width) particle.x = 0;
            if (particle.y < 0) particle.y = this.canvas.height;
            if (particle.y > this.canvas.height) particle.y = 0;
            
            // 根据深度调整大小和透明度
            const size = particle.size * particle.z;
            const opacity = particle.opacity * particle.z;
            
            // 绘制粒子
            this.ctx.save();
            this.ctx.globalAlpha = opacity;
            
            // 粒子发光效果
            const gradient = this.ctx.createRadialGradient(
                particle.x, particle.y, 0,
                particle.x, particle.y, size * 2
            );
            gradient.addColorStop(0, 'rgba(150, 200, 255, 1)');
            gradient.addColorStop(1, 'rgba(150, 200, 255, 0)');
            
            this.ctx.fillStyle = gradient;
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, size * 2, 0, Math.PI * 2);
            this.ctx.fill();
            
            // 粒子核心
            this.ctx.fillStyle = 'rgba(200, 230, 255, 0.8)';
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, size, 0, Math.PI * 2);
            this.ctx.fill();
            
            this.ctx.restore();
        });
    }

    /**
     * 绘制暗角效果（增强纵深感）
     */
    drawVignette() {
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;
        const radius = Math.max(this.canvas.width, this.canvas.height) * 0.8;
        
        const gradient = this.ctx.createRadialGradient(
            centerX, centerY, radius * 0.3,
            centerX, centerY, radius
        );
        
        gradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0.4)');
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    /**
     * 绘制深度指示器（可选，用于调试）
     */
    drawDepthIndicators(targets) {
        if (!targets || targets.length === 0) return;
        
        this.ctx.save();
        this.ctx.font = '12px monospace';
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        
        targets.forEach(target => {
            if (target.z !== undefined) {
                const depthText = `Z: ${target.z.toFixed(2)}`;
                this.ctx.fillText(depthText, target.x + target.size + 5, target.y);
            }
        });
        
        this.ctx.restore();
    }

    /**
     * 更新画布尺寸
     */
    updateCanvasSize(width, height) {
        this.canvas.width = width;
        this.canvas.height = height;
        this.vanishingPoint.x = width / 2;
        this.vanishingPoint.y = height / 2;
    }
}

// 兼容性导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Background3D;
}
