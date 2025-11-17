// D:/.../processDesigner/composables/nodeConfig.ts

// ⬇️ 关键：从 core 中导入 Model 和 View 两种基类
import {
    CircleNode,
    CircleNodeModel,
    RectNode,
    RectNodeModel,
    DiamondNode,
    DiamondNodeModel,
  } from '@logicflow/core';
  import type LogicFlow from '@logicflow/core'; // 仅用于类型提示
  
  // --- 1. 申请 (红色圆形) ---
  // ⬇️ 关键：继承 CircleNodeModel
  class ApplyNodeModel extends CircleNodeModel {
    constructor(data: any, graphModel: any) {
      data.text = data.text || '申请';
      super(data, graphModel);
      this.r = 40; // 设置半径
    }
  
    // 重写节点样式
    getNodeStyle() {
      const style = super.getNodeStyle();
      style.stroke = '#E53935';
      style.strokeWidth = 2;
      return style;
    }
  
    // 重写文本样式
    getTextStyle() {
      const style = super.getTextStyle();
      style.color = '#E53935';
      style.fontSize = 12;
      return style;
    }
  }
  
  // --- 2. 审批 (绿色方形) ---
  // ⬇️ 关键：继承 RectNodeModel
  class ApproveNodeModel extends RectNodeModel {
    constructor(data: any, graphModel: any) {
      data.text = data.text || '审批';
      super(data, graphModel);
      this.width = 80;
      this.height = 50;
      this.radius = 5; // 圆角
    }
  
    getNodeStyle() {
      const style = super.getNodeStyle();
      style.stroke = '#4CAF50';
      style.strokeWidth = 2;
      return style;
    }
  
    getTextStyle() {
      const style = super.getTextStyle();
      style.color = '#4CAF50';
      style.fontSize = 12;
      return style;
    }
  }
  
  // --- 3. 判断 (蓝色菱形) ---
  // ⬇️ 关键：继承 DiamondNodeModel
  class JudgeNodeModel extends DiamondNodeModel {
    constructor(data: any, graphModel: any) {
      data.text = data.text || '判断';
      super(data, graphModel);
      this.w = 100;
      this.h = 60;
    }
  
    getNodeStyle() {
      const style = super.getNodeStyle();
      style.stroke = '#1E88E5';
      style.strokeWidth = 2;
      return style;
    }
  
    getTextStyle() {
      const style = super.getTextStyle();
      style.color = '#1E88E5';
      style.fontSize = 12;
      return style;
    }
  }
  
  // --- 4. 结果 (红色圆形) ---
  // ⬇️ 关键：继承 CircleNodeModel
  class ResultNodeModel extends CircleNodeModel {
    constructor(data: any, graphModel: any) {
      data.text = data.text || '结果';
      super(data, graphModel);
      this.r = 40;
    }
  
    getNodeStyle() {
      const style = super.getNodeStyle();
      style.stroke = '#E53935';
      style.strokeWidth = 2;
      return style;
    }
  
    getTextStyle() {
      const style = super.getTextStyle();
      style.color = '#E53935';
      style.fontSize = 12;
      return style;
    }
  }
  
  
  /**
   * 导出一个统一的注册函数 (v2.x 适配版)
   * @param lf LogicFlow 实例
   */
  export function registerCustomNodes(lf: LogicFlow) {
    lf.register({
      type: 'apply-node',
      view: CircleNode,     // ⬇️ 关键：View 使用 CircleNode
      model: ApplyNodeModel // ⬇️ 关键：Model 使用我们自定义的 Model
    });
    lf.register({
      type: 'approve-node',
      view: RectNode,
      model: ApproveNodeModel
    });
    lf.register({
      type: 'judge-node',
      view: DiamondNode,
      model: JudgeNodeModel
    });
    lf.register({
      type: 'result-node',
      view: CircleNode,
      model: ResultNodeModel
    });
  }