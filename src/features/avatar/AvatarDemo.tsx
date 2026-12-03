import { apiEnabled } from '@/api/session';
import GoalSettings from '../GoalSettings';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Platform, StyleSheet, View } from 'react-native';
import { Button, Card, Copy, Flow } from '@/ui/Flow';
import { colors } from '@/design/tokens';
import { EnergyAvatar } from './EnergyAvatar';
import type { Motion } from './AvatarScene';
import type { BeanEmblemOpacity } from './useBeanPreview';
import { dailyEnergy } from './energy';
import { useEnergyPreview } from './EnergyPreview';

function AvatarPreview() {
  const [motion, setMotion] = useState<Motion>('idle');
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [opacity, setOpacity] = useState<BeanEmblemOpacity>('original');
  const [relief, setRelief] = useState(false);
  const [angled, setAngled] = useState(false);
  const web = Platform.OS === 'web';
  const { energy, setEnergy, goal, setGoal } = useEnergyPreview();
  const daily = dailyEnergy(energy.green, energy.blue, goal);
  function addEnergy(source: 'green' | 'blue') {
    const next = { ...energy, [source]: energy[source] + 10 };
    setEnergy(next);
    if (dailyEnergy(next.green, next.blue, goal).complete) setMotion('celebrate');
  }
  function changeGoal(value: number) {
    setGoal(value);
    setMotion(dailyEnergy(energy.green, energy.blue, value).complete ? 'celebrate' : 'idle');
  }
  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled().then(value => { if (mounted && value) setPlaying(false); });
    const reduce = AccessibilityInfo.addEventListener('reduceMotionChanged', value => { if (value) setPlaying(false); });
    return () => { mounted = false; reduce.remove(); };
  }, []);
  return <Flow title="Seu avatar em movimento">
    <Copy muted>Prova de conceito · sua energia física e intelectual, juntas.</Copy>
    <View style={styles.viewport} accessibilityLabel={`Avatar de energia em 3D. Energia física: ${energy.green} EV. Energia mental: ${energy.blue} EV. Total: ${daily.total} de ${goal} EV hoje.`}>
      <EnergyAvatar beanPreview emblemPreview={web ? { opacity, relief } : undefined} previewAngle={web ? (angled ? Math.PI / 4 : 0) : undefined} motion={motion} playing={playing} respectReducedMotion={false} speed={speed} greenProgress={daily.greenProgress} blueProgress={daily.blueProgress} height={420} />
    </View>
    {web && <Card title="Teste do emblema Fiocruz">
      {([['whole', 'Emblema inteiro a 20%'], ['surround', 'Só o entorno a 0%']] as const).map(([mode, label]) => (
        <Button key={mode} title={opacity === mode ? `✓ ${label}` : label} secondary={opacity !== mode} onPress={() => {
          if (motion === 'walk') setMotion('idle');
          setOpacity(opacity === mode ? 'original' : mode);
        }} />
      ))}
      <Button title={relief ? '✓ Relevo visual' : 'Relevo visual'} secondary={!relief} onPress={() => { if (motion === 'walk') setMotion('idle'); setRelief(!relief); }} />
      <Button title={angled ? 'Ver de frente' : 'Ver em ângulo'} secondary onPress={() => { if (motion === 'walk') setMotion('idle'); setAngled(!angled); }} />
    </Card>}
    <Card title={`Energia Vital de hoje · ${daily.total} / ${goal} EV`}>
      <Copy>{Math.round(daily.progress)}% da meta diária · {daily.complete ? 'Meta atingida!' : `Faltam ${daily.remaining} EV`}</Copy>
      <View style={styles.energyRow}><View style={[styles.dot, { backgroundColor: colors.lime }]} /><Copy>Física · {energy.green} EV</Copy></View>
      <View style={styles.energyRow}><View style={[styles.dot, { backgroundColor: colors.primary }]} /><Copy>Mental · {energy.blue} EV</Copy></View>
      <Copy muted>Atividades físicas e mentais somam EV para a mesma meta. Qualquer combinação conta.</Copy>
    </Card>
    <Card title="Minha meta diária na simulação">
      {[50, 100, 150].map(value => <Button key={value} title={`${goal === value ? '✓ ' : ''}${value} EV por dia`} secondary={goal !== value} onPress={() => changeGoal(value)} />)}
      <Copy muted>O objetivo é manter a constância diária em EV. O arco mostra o progresso, sem cotas obrigatórias por tipo.</Copy>
    </Card>
    <Card title="Experimentar movimentos">
      {([['idle', 'Respirar'], ['walk', 'Caminhar'], ['wave', 'Acenar'], ['celebrate', 'Comemorar'], ['tired', 'Cansado']] as const).map(([value, label]) => <Button key={value} title={`${motion === value ? '✓ ' : ''}${label}`} secondary={motion !== value} onPress={() => { setMotion(value); }} />)}
      <Button title={playing ? 'Pausar animação' : 'Reproduzir animação'} secondary onPress={() => setPlaying(!playing)} />
      <Button title={`Velocidade: ${speed}×`} secondary onPress={() => setSpeed(speed === 1 ? 1.5 : speed === 1.5 ? .5 : 1)} />
    </Card>
    <Card title="Simular atividades de hoje">
      <Button title="Atividade física · +10 EV" onPress={() => addEnergy('green')} />
      <Button title="Atividade mental · +10 EV" secondary onPress={() => addEnergy('blue')} />
      <Button title="Reiniciar energias do dia" secondary onPress={() => { setEnergy({ green: 0, blue: 0 }); setMotion('idle'); }} />
      <Copy muted>Dados fictícios desta tela. Cada botão adiciona 10 EV apenas para testar; a conversão de atividades em EV ainda será definida. A prévia é compartilhada com a tela Hoje e reinicia ao sair da sessão.</Copy>
    </Card>
  </Flow>;
}
const styles = StyleSheet.create({ energyRow: { flexDirection: 'row', alignItems: 'center', gap: 10 }, dot: { width: 12, height: 12, borderRadius: 6 }, viewport: { height: 420, overflow: 'hidden', borderRadius: 24, backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border } });

export default function AvatarDemo() { return apiEnabled ? <GoalSettings /> : <AvatarPreview />; }
