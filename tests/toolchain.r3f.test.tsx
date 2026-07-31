import ReactThreeTestRenderer from '@react-three/test-renderer';
import { describe, expect, it } from 'vitest';

/**
 * Teste de fumaca do `@react-three/test-renderer` (tarefa 1.3, requisito 20.5):
 * prova que da para asserir sobre a arvore de cena sem GPU real e sem contexto
 * WebGL. E a base dos testes da camada 3D (tarefas 9.x, P23 a P27); aqui so
 * verificamos que a toolchain monta e desmonta uma cena.
 */
describe('toolchain: @react-three/test-renderer sem GPU', () => {
  it('monta uma cena minima e permite asserir sobre a arvore', async () => {
    const renderer = await ReactThreeTestRenderer.create(
      <mesh>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial color="white" />
      </mesh>,
    );

    expect(renderer.scene.children).toHaveLength(1);
    expect(renderer.scene.children[0]?.type).toBe('Mesh');

    await renderer.unmount();
  });
});
