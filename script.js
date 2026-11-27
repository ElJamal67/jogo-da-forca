const rounds = [
 {word:'ATENUACAO',category:'PERTURBAÇÕES',hint:'Perda de potência do sinal durante a propagação.',explanation:'A atenuação é a diminuição da potência ou amplitude de um sinal à medida que este percorre o meio de transmissão.'},
 {word:'FREQUENCIA',category:'SINAIS',hint:'Número de ciclos de um sinal por segundo; mede-se em hertz (Hz).',explanation:'A frequência indica quantos ciclos completos ocorrem por segundo. A unidade é o hertz (Hz).'},
 {word:'AMPLITUDE',category:'SINAIS',hint:'Valor máximo que um sinal atinge em relação ao seu nível de referência.',explanation:'A amplitude representa a intensidade ou valor máximo de um sinal. Em muitos contextos está relacionada com a potência do sinal.'},
 {word:'MODULACAO',category:'CODIFICAÇÃO',hint:'Processo que altera uma característica de uma onda portadora para transportar informação.',explanation:'A modulação adapta um sinal de informação a uma onda portadora, alterando parâmetros como amplitude, frequência ou fase.'},
 {word:'MULTIPLEXACAO',category:'TRANSMISSÃO',hint:'Técnica que permite combinar vários sinais para os transmitir através de um mesmo canal.',explanation:'A multiplexação reúne vários fluxos de informação num único meio de transmissão. A separação dos fluxos é feita no destino.'},
 {word:'LARGURA DE BANDA',category:'CANAL',hint:'Intervalo de frequências que um canal consegue transmitir; também é usado para caracterizar a capacidade do canal.',explanation:'A largura de banda corresponde ao intervalo de frequências disponível num canal. Não deve ser confundida diretamente com a taxa de transferência de dados.'},
 {word:'BIT',category:'DADOS',hint:'Unidade mínima de informação digital, que pode assumir 0 ou 1.',explanation:'O bit é a unidade básica de informação digital e pode representar um de dois valores: 0 ou 1.'},
 {word:'TRAMA',category:'REDES',hint:'Unidade de dados organizada para transmissão numa camada de ligação de dados.',explanation:'Uma trama é uma unidade de transmissão que inclui dados e informação de controlo, como endereços e verificação de erros, conforme a tecnologia utilizada.'},
 {word:'INTERFERENCIA',category:'PERTURBAÇÕES',hint:'Perturbação causada pela sobreposição indesejada de sinais.',explanation:'A interferência ocorre quando sinais indesejados afetam o sinal transmitido, podendo dificultar a sua receção correta.'},
 {word:'DISTORCAO',category:'PERTURBAÇÕES',hint:'Alteração da forma do sinal durante a transmissão.',explanation:'A distorção acontece quando a forma do sinal recebido difere da forma do sinal original, por exemplo devido à resposta não uniforme do canal.'},
 {word:'SIMPLEX',category:'TIPOS DE TRANSMISSÃO',hint:'Comunicação que ocorre num único sentido.',explanation:'No modo simplex, a informação circula apenas numa direção. Um exemplo clássico é uma transmissão de rádio de emissão para receção.'},
 {word:'HALF DUPLEX',category:'TIPOS DE TRANSMISSÃO',hint:'Comunicação nos dois sentidos, mas não em simultâneo.',explanation:'No half-duplex, ambos os equipamentos podem transmitir e receber, mas têm de alternar: não comunicam nos dois sentidos ao mesmo tempo.'},
 {word:'FULL DUPLEX',category:'TIPOS DE TRANSMISSÃO',hint:'Comunicação nos dois sentidos ao mesmo tempo.',explanation:'No full-duplex, os dois equipamentos conseguem transmitir e receber simultaneamente.'},
 {word:'TDM',category:'MULTIPLEXAÇÃO',hint:'Multiplexação por divisão do tempo: cada sinal utiliza intervalos temporais próprios.',explanation:'Na TDM (Time Division Multiplexing), vários sinais partilham o canal usando intervalos de tempo distintos.'},
 {word:'FDM',category:'MULTIPLEXAÇÃO',hint:'Multiplexação por divisão da frequência: cada sinal ocupa uma banda de frequências diferente.',explanation:'Na FDM (Frequency Division Multiplexing), o canal é dividido em bandas de frequência, permitindo transportar vários sinais em simultâneo.'}
];
const $=id=>document.getElementById(id);let roundIndex=0,score=0,misses=0,usedHint=false,finished=false,soundOn=true,audioContext;
const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
function normalized(s){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase()}
function playTone(type){
 if(!soundOn)return;
 try{
  audioContext=audioContext||new(window.AudioContext||window.webkitAudioContext)();
  if(audioContext.state==='suspended')audioContext.resume();
  const now=audioContext.currentTime;
  const sequences={
   correct:[{f:740,t:0,d:.11},{f:980,t:.09,d:.14}],
   error:[{f:220,t:0,d:.16}],
   defeat:[{f:440,t:0,d:.18},{f:330,t:.17,d:.2},{f:220,t:.36,d:.32}],
   victory:[{f:523,t:0,d:.14},{f:659,t:.13,d:.14},{f:784,t:.26,d:.14},{f:1046,t:.39,d:.35}],
   good:[{f:740,t:0,d:.11},{f:980,t:.14,d:.14}],bad:[{f:220,t:0,d:.16}]
  };
  (sequences[type]||sequences.error).forEach(note=>{
   const osc=audioContext.createOscillator(),gain=audioContext.createGain();
   osc.connect(gain);gain.connect(audioContext.destination);osc.type='sine';
   osc.frequency.setValueAtTime(note.f,now+note.t);
   gain.gain.setValueAtTime(.0001,now+note.t);
   gain.gain.exponentialRampToValueAtTime(.12,now+note.t+.015);
   gain.gain.exponentialRampToValueAtTime(.0001,now+note.t+note.d);
   osc.start(now+note.t);osc.stop(now+note.t+note.d+.01);
  });
 }catch(e){}
}
function current(){return rounds[roundIndex]}
function render(){const r=current();misses=0;usedHint=false;finished=false;$('roundTitle').textContent=`Ronda ${String(roundIndex+1).padStart(2,'0')}`;$('categoryTag').textContent=r.category;$('hintText').textContent=r.hint;$('progressText').textContent=String(roundIndex+1).padStart(2,'0');$('progressBar').style.width=`${((roundIndex+1)/rounds.length)*100}%`;$('score').textContent=String(score).padStart(3,'0');$('attemptsValue').textContent='6';$('feedback').textContent='Escolhe uma letra para começar.';$('feedback').className='feedback';$('nextButton').disabled=true;$('nextButton').textContent=roundIndex===rounds.length-1?'Ver resultado →':'Próxima ronda →';$('hintButton').disabled=false;$('hintCost').textContent='−5 XP';$('person').querySelectorAll('[data-part]').forEach(p=>p.classList.remove('visible'));drawWord();drawKeyboard();drawAttempts()}
function drawWord(){const r=current(),word=normalized(r.word);$('wordDisplay').innerHTML='';[...word].forEach((ch,i)=>{const slot=document.createElement('span');slot.className=ch===' '?'letter-slot space':'letter-slot';slot.dataset.index=i;slot.textContent=ch===' '?'':(revealed.has(i)?ch:'');$('wordDisplay').appendChild(slot)})}
let revealed=new Set();function drawKeyboard(){const k=$('keyboard');k.innerHTML='';alphabet.forEach(letter=>{const b=document.createElement('button');b.className='key';b.textContent=letter;b.type='button';b.setAttribute('aria-label',`Letra ${letter}`);b.addEventListener('click',()=>guess(letter,b));k.appendChild(b)})}
function drawAttempts(){[...$('attemptDots').children].forEach((dot,i)=>dot.classList.toggle('off',i>=6-misses));$('attemptsValue').textContent=6-misses}
function guess(letter,button){if(finished||button.disabled)return;button.disabled=true;const word=normalized(current().word);if(word.includes(letter)){button.classList.add('correct');playTone('correct');[...word].forEach((ch,i)=>{if(ch===letter)revealed.add(i)});drawWord();$('feedback').textContent='Boa! A letra faz parte da palavra.';$('feedback').className='feedback good';if([...word].every((ch,i)=>ch===' '||revealed.has(i)))endRound(true)}else{button.classList.add('wrong');misses++;playTone('error');drawAttempts();const part=$('person').querySelector(`[data-part="${misses}"]`);if(part)part.classList.add('visible');$('feedback').textContent='Essa letra não está na palavra. Tenta outra.';$('feedback').className='feedback bad';if(misses>=6){playTone('defeat');endRound(false)}}}
function endRound(won){finished=true;if(won){score+=usedHint?5:10;$('feedback').textContent='Palavra descoberta!';$('feedback').className='feedback good'}else{$('feedback').textContent='As tentativas terminaram.';$('feedback').className='feedback bad'}$('score').textContent=String(score).padStart(3,'0');$('nextButton').disabled=false;$('hintButton').disabled=true;$('resultTitle').textContent=won?'Conceito descodificado!':'Ronda concluída';$('modalIcon').textContent=won?'✓':'⌁';$('answerReveal').textContent=current().word;$('explanationText').textContent=current().explanation;$('continueButton').textContent=roundIndex===rounds.length-1?'Ver resultado final →':'Continuar →';$('resultModal').classList.remove('hidden')}
$('nextButton').addEventListener('click',()=>{if(roundIndex===rounds.length-1){playTone('victory');$('finishModal').classList.remove('hidden');$('finalScore').textContent=`${String(score).padStart(3,'0')} XP`}else{$('resultModal').classList.remove('hidden')}});
$('continueButton').addEventListener('click',()=>{$('resultModal').classList.add('hidden');if(roundIndex===rounds.length-1){playTone('victory');$('finishModal').classList.remove('hidden');$('finalScore').textContent=`${String(score).padStart(3,'0')} XP`}else{roundIndex++;revealed=new Set();render()}});
$('hintButton').addEventListener('click',()=>{if(usedHint||finished)return;usedHint=true;score=Math.max(0,score-5);$('score').textContent=String(score).padStart(3,'0');$('hintButton').disabled=true;$('hintText').textContent=current().hint+' (Pista consultada.)';$('hintCost').textContent='Utilizada';$('feedback').textContent='Pista consultada. Boa sorte!';$('feedback').className='feedback';});
$('soundToggle').addEventListener('click',()=>{soundOn=!soundOn;$('soundToggle').innerHTML=soundOn?'♫ <span>Som ligado</span>':'♫ <span>Som desligado</span>';if(soundOn)playTone('good')});
$('restartButton').addEventListener('click',()=>{roundIndex=0;score=0;revealed=new Set();$('finishModal').classList.add('hidden');render()});
revealed=new Set();render();
