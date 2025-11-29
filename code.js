// code.js
// Mostra a interface gráfica (UI)
figma.showUI(__html__, { width: 400, height: 650, themeColors: true });

// Escuta mensagens vindas do arquivo ui.html
figma.ui.onmessage = async (msg) => {

  if (msg.type === 'get-selected-frames') {
    const selection = figma.currentPage.selection;

    // Filtra apenas Frames, Componentes ou Instâncias
    const frames = selection.filter(node => 
      node.type === 'FRAME' || 
      node.type === 'COMPONENT' || 
      node.type === 'INSTANCE'
    );

    if (frames.length === 0) {
      figma.ui.postMessage({ type: 'error', message: 'Selecione pelo menos 1 Frame para animar.' });
      return;
    }

    // Ordena visualmente pela posição X (da esquerda para a direita)
    frames.sort((a, b) => a.x - b.x);

    figma.ui.postMessage({ 
      type: 'status', 
      message: `Processando ${frames.length} frames...` 
    });

    try {
      const frameData = [];

      // Exporta cada frame como PNG de alta qualidade (Scale 2x)
      for (const node of frames) {
        const bytes = await node.exportAsync({
          format: 'PNG',
          constraint: { type: 'SCALE', value: 2 }
        });

        frameData.push({
          id: node.id,
          name: node.name,
          width: node.width,
          height: node.height,
          bytes: bytes
        });
      }

      // Envia os dados das imagens para a UI processar o vídeo
      figma.ui.postMessage({
        type: 'frames-loaded',
        data: frameData
      });

    } catch (err) {
      figma.ui.postMessage({ type: 'error', message: 'Erro ao exportar frames: ' + err });
    }
  }

  if (msg.type === 'notify') {
    figma.notify(msg.message);
  }
};