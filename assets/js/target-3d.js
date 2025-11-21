// ===== 3D 目标球体类 =====
class Target3D {
    constructor(x, y, size, createdTime, id, canvasWidth, canvasHeight) {
        this.x = x;
        this.y = y;
        this.baseSize = size;
        this.createdTime = createdTime;
        this.id = id;
        this.isHit = false;
        
        // 3D 深度相关
        this.z = Math.random() * 0.7 + 0.3; // 深度 0.3-1.0 (1.0最近)
        this.size = this.baseSize * this.z; // 根据深度调整大小
        
        // 动画相关
        this.pulsePhase = Math.random() * Math.PI * 2;
        this.rotationX = 0;
        this.rotationY = 0;
        this.rotationSpeed = (Math.random() - 0.5) * 0.02;
        
        // 浮动效果
        this.floatOffset = Math.random() * Math.PI * 2;
        this.floatSpeed = 0.02 + Math.random() * 0.01;
        this.floatAmplitude = 2 * this.z; // 深度越近浮动越明显
        
        // 光照相关
        this.lightAngle = Math.random() * Math.PI * 2;
        
        // 边界检查，确保球体完全在画布内
        const margin = this.size + 10;
        this.x = Math.max(margin, Math.min(canvasWidth - margin, this.x));
        this.y = Math.max(margin, Math.min(canvasHeight - margin, this.y));
    }

    /**
     * 绘制3D球体
     * @param {CanvasRenderingContext2D} ctx 
     * @param {number} currentTime 
     * @param {number} lifetime 
     * @param {string} color 
     * @returns {boolean} 是否还存活
     */
    draw(ctx, currentTime, lifetime, color) {
        // 计算剩余生命值
        const age = currentTime - this.createdTime;
        const lifeRatio = 1 - (age / lifetime);
        
        if (lifeRatio <= 0) return false; // 目标过期

        // 更新动画状态
        this.pulsePhase += 0.05;
        this.rotationY += this.rotationSpeed;
        this.floatOffset += this.floatSpeed;
        
        // 脉冲效果（根据生命值调整）
        const pulse = Math.sin(this.pulsePhase) * 2 * lifeRatio;
        const currentSize = this.size + pulse;
        
        // 浮动效果
        const floatY = Math.sin(this.floatOffset) * this.floatAmplitude;
        const drawY = this.y + floatY;

        // 保存上下文
        ctx.save();

        // 1. 绘制阴影（根据深度调整）
        this.drawShadow(ctx, this.x, drawY, currentSize);

        // 2. 绘制外发光（警告效果）
        if (lifeRatio < 0.3) {
            this.drawGlow(ctx, this.x, drawY, currentSize, '#FF5252');
        }

        // 3. 绘制球体主体
        this.drawSphere(ctx, this.x, drawY, currentSize, color, lifeRatio);

        // 4. 绘制高光
        this.drawHighlight(ctx, this.x, drawY, currentSize);

        // 5. 绘制深度指示器（环）
        this.drawDepthRing(ctx, this.x, drawY, currentSize, lifeRatio);

        // 6. 绘制生命条（3D效果）
        this.drawLifeBar(ctx, this.x, drawY, currentSize, lifeRatio);

        ctx.restore();

        return true; // 目标仍然存活
    }

    /**
     * 绘制阴影
     */
    drawShadow(ctx, x, y, size) {
        const shadowSize = size * 0.6 * this.z;
        const shadowY = y + size + 5 + (1 - this.z) * 10; // 深度越远阴影越高
        const shadowAlpha = 0.15 * this.z; // 深度越远阴影越淡

        const shadowGradient = ctx.createRadialGradient(
            x, shadowY, 0,
            x, shadowY, shadowSize
        );
        shadowGradient.addColorStop(0, `rgba(0, 0, 0, ${shadowAlpha})`);
        shadowGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.beginPath();
        ctx.ellipse(x, shadowY, shadowSize, shadowSize * 0.3, 0, 0, Math.PI * 2);
        ctx.fillStyle = shadowGradient;
        ctx.fill();
    }

    /**
     * 绘制外发光
     */
    drawGlow(ctx, x, y, size, color) {
        const glowSize = size * 1.3;
        const glowGradient = ctx.createRadialGradient(x, y, size * 0.5, x, y, glowSize);
        glowGradient.addColorStop(0, 'transparent');
        glowGradient.addColorStop(0.5, color.replace(')', ', 0.3)').replace('rgb', 'rgba'));
        glowGradient.addColorStop(1, 'transparent');

        ctx.beginPath();
        ctx.arc(x, y, glowSize, 0, Math.PI * 2);
        ctx.fillStyle = glowGradient;
        ctx.fill();
    }

    /**
     * 绘制球体主体（模拟3D光照）
     */
    drawSphere(ctx, x, y, size, color, lifeRatio) {
        // 光源位置（左上方）
        const lightX = x - size * 0.3;
        const lightY = y - size * 0.3;

        // 创建球体渐变（模拟3D光照）
        const sphereGradient = ctx.createRadialGradient(
            lightX, lightY, size * 0.1,
            x, y, size
        );

        // 解析颜色
        const baseColor = this.parseColor(color);
        
        // 高光区域（亮）
        sphereGradient.addColorStop(0, this.lightenColor(baseColor, 60));
        sphereGradient.addColorStop(0.3, this.lightenColor(baseColor, 30));
        
        // 中间色
        sphereGradient.addColorStop(0.5, color);
        
        // 阴影区域（暗）
        sphereGradient.addColorStop(0.8, this.darkenColor(baseColor, 30));
        sphereGradient.addColorStop(1, this.darkenColor(baseColor, 50));

        // 绘制球体
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fillStyle = sphereGradient;
        ctx.fill();

        // 添加外轮廓（增强立体感）
        ctx.strokeStyle = this.darkenColor(baseColor, 40);
        ctx.lineWidth = 1.5 * this.z;
        ctx.stroke();

        // 根据生命值添加额外效果
        if (lifeRatio < 0.5) {
            // 危险状态：添加红色边缘
            ctx.strokeStyle = `rgba(255, 82, 82, ${1 - lifeRatio})`;
            ctx.lineWidth = 2 * this.z;
            ctx.stroke();
        }
    }

    /**
     * 绘制高光（镜面反射效果）
     */
    drawHighlight(ctx, x, y, size) {
        // 主高光
        const highlightX = x - size * 0.25;
        const highlightY = y - size * 0.25;
        const highlightSize = size * 0.35;

        const highlightGradient = ctx.createRadialGradient(
            highlightX, highlightY, 0,
            highlightX, highlightY, highlightSize
        );
        highlightGradient.addColorStop(0, 'rgba(255, 255, 255, 0.8)');
        highlightGradient.addColorStop(0.3, 'rgba(255, 255, 255, 0.4)');
        highlightGradient.addColorStop(1, 'transparent');

        ctx.beginPath();
        ctx.arc(highlightX, highlightY, highlightSize, 0, Math.PI * 2);
        ctx.fillStyle = highlightGradient;
        ctx.fill();

        // 次高光（增加真实感）
        const highlight2X = x + size * 0.15;
        const highlight2Y = y + size * 0.2;
        const highlight2Size = size * 0.15;

        const highlight2Gradient = ctx.createRadialGradient(
            highlight2X, highlight2Y, 0,
            highlight2X, highlight2Y, highlight2Size
        );
        highlight2Gradient.addColorStop(0, 'rgba(255, 255, 255, 0.4)');
        highlight2Gradient.addColorStop(1, 'transparent');

        ctx.beginPath();
        ctx.arc(highlight2X, highlight2Y, highlight2Size, 0, Math.PI * 2);
        ctx.fillStyle = highlight2Gradient;
        ctx.fill();
    }

    /**
     * 绘制深度指示环
     */
    drawDepthRing(ctx, x, y, size, lifeRatio) {
        // 根据深度绘制轨道环（越远越大）
        const ringSize = size + (1 - this.z) * 15;
        const ringAlpha = 0.2 + (1 - this.z) * 0.2;

        ctx.beginPath();
        ctx.arc(x, y, ringSize, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 255, 255, ${ringAlpha * lifeRatio})`;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([3, 3]);
        ctx.stroke();
        ctx.setLineDash([]); // 重置虚线
    }

    /**
     * 绘制3D生命条
     */
    drawLifeBar(ctx, x, y, size, lifeRatio) {
        const barWidth = size * 2.2;
        const barHeight = 5;
        const barX = x - barWidth / 2;
        const barY = y + size + 12;

        // 3D底座阴影
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.fillRect(barX, barY + 2, barWidth, barHeight);

        // 背景（深色）
        ctx.fillStyle = 'rgba(50, 50, 50, 0.6)';
        ctx.fillRect(barX, barY, barWidth, barHeight);
        
        // 生命条（渐变）
        const barGradient = ctx.createLinearGradient(barX, barY, barX + barWidth * lifeRatio, barY);
        
        if (lifeRatio > 0.5) {
            barGradient.addColorStop(0, '#4CAF50');
            barGradient.addColorStop(1, '#8BC34A');
        } else if (lifeRatio > 0.25) {
            barGradient.addColorStop(0, '#FF9800');
            barGradient.addColorStop(1, '#FFC107');
        } else {
            barGradient.addColorStop(0, '#F44336');
            barGradient.addColorStop(1, '#FF5252');
        }
        
        ctx.fillStyle = barGradient;
        ctx.fillRect(barX, barY, barWidth * lifeRatio, barHeight);

        // 高光效果
        const highlightGradient = ctx.createLinearGradient(barX, barY, barX, barY + barHeight / 2);
        highlightGradient.addColorStop(0, 'rgba(255, 255, 255, 0.4)');
        highlightGradient.addColorStop(1, 'transparent');
        ctx.fillStyle = highlightGradient;
        ctx.fillRect(barX, barY, barWidth * lifeRatio, barHeight / 2);

        // 边框
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 1;
        ctx.strokeRect(barX, barY, barWidth, barHeight);
    }

    /**
     * 检查点击碰撞（考虑3D深度）
     */
    isClicked(clickX, clickY) {
        const distance = Math.sqrt((clickX - this.x) ** 2 + (clickY - this.y) ** 2);
        return distance <= this.size;
    }

    /**
     * 辅助函数：解析颜色
     */
    parseColor(color) {
        // 简单的hex颜色解析
        if (color.startsWith('#')) {
            return color;
        }
        return color;
    }

    /**
     * 辅助函数：加亮颜色
     */
    lightenColor(color, percent) {
        if (!color.startsWith('#')) return color;
        
        const num = parseInt(color.replace('#', ''), 16);
        const r = Math.min(255, ((num >> 16) & 0xFF) + percent);
        const g = Math.min(255, ((num >> 8) & 0xFF) + percent);
        const b = Math.min(255, (num & 0xFF) + percent);
        
        return `rgb(${r}, ${g}, ${b})`;
    }

    /**
     * 辅助函数：加深颜色
     */
    darkenColor(color, percent) {
        if (!color.startsWith('#')) return color;
        
        const num = parseInt(color.replace('#', ''), 16);
        const r = Math.max(0, ((num >> 16) & 0xFF) - percent);
        const g = Math.max(0, ((num >> 8) & 0xFF) - percent);
        const b = Math.max(0, (num & 0xFF) - percent);
        
        return `rgb(${r}, ${g}, ${b})`;
    }
}

// 兼容性：如果没有使用模块系统，确保类可以被访问
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Target3D;
}
