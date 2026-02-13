import Phaser from "phaser";

export class SpeechBubble extends Phaser.GameObjects.Container {
    private bubbleGraphics: Phaser.GameObjects.Graphics;
    private textObject: Phaser.GameObjects.Text;
    private timerEvent?: Phaser.Time.TimerEvent;

    constructor(scene: Phaser.Scene, x: number, y: number, text: string, duration: number = 3000) {
        super(scene, x, y);

        this.scene = scene;
        this.bubbleGraphics = this.scene.add.graphics();
        this.add(this.bubbleGraphics);

        // Create text
        const style = {
            fontFamily: 'Arial',
            fontSize: '14px',
            color: '#000000',
            align: 'center',
            wordWrap: { width: 150, useAdvancedWrap: true }
        };

        this.textObject = this.scene.add.text(0, 0, text, style);
        this.textObject.setOrigin(0.5);
        this.add(this.textObject);

        this.drawBubble();

        // Add to scene
        this.scene.add.existing(this);

        // Auto destroy
        if (duration > 0) {
            this.timerEvent = this.scene.time.delayedCall(duration, () => {
                this.destroy();
            });
        }
    }

    private drawBubble(): void {
        const padding = 10;
        const textWidth = this.textObject.width;
        const textHeight = this.textObject.height;

        const bubbleWidth = textWidth + (padding * 2);
        const bubbleHeight = textHeight + (padding * 2);

        this.bubbleGraphics.clear();
        this.bubbleGraphics.fillStyle(0xffffff, 1);
        this.bubbleGraphics.lineStyle(2, 0x000000, 1);

        // Draw rounded rectangle
        // Position relative to container (0,0 is center of bubble)
        this.bubbleGraphics.fillRoundedRect(-bubbleWidth / 2, -bubbleHeight / 2, bubbleWidth, bubbleHeight, 10);
        this.bubbleGraphics.strokeRoundedRect(-bubbleWidth / 2, -bubbleHeight / 2, bubbleWidth, bubbleHeight, 10);

        // Draw tail
        const tailHeight = 10;
        const tailWidth = 10;

        // Check if we have enough space for graphics commands
        this.bubbleGraphics.beginPath();
        this.bubbleGraphics.moveTo(-tailWidth / 2, bubbleHeight / 2); // Start left of center bottom
        this.bubbleGraphics.lineTo(0, bubbleHeight / 2 + tailHeight); // Point down
        this.bubbleGraphics.lineTo(tailWidth / 2, bubbleHeight / 2); // End right of center bottom
        this.bubbleGraphics.closePath();
        this.bubbleGraphics.fillPath();
        this.bubbleGraphics.strokePath();

        // Redraw the bottom line of the rect to cover the tail stroke overlap (optional polish)
        this.bubbleGraphics.lineStyle(2, 0xffffff, 1);
        this.bubbleGraphics.beginPath();
        this.bubbleGraphics.moveTo(-tailWidth / 2 + 2, bubbleHeight / 2);
        this.bubbleGraphics.lineTo(tailWidth / 2 - 2, bubbleHeight / 2);
        this.bubbleGraphics.strokePath();
    }

    public updateText(text: string): void {
        this.textObject.setText(text);
        this.drawBubble();
    }

    destroy(fromScene?: boolean): void {
        if (this.timerEvent) {
            this.timerEvent.remove();
        }
        super.destroy(fromScene);
    }
}
