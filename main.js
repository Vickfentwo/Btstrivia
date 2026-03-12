// ------------------- INICIO ESCENA -------------------
class InicioScene extends Phaser.Scene {

    constructor(){
        super("InicioScene");
    }

    preload(){
        this.load.image("fondoInicio","fondo.png");
    }

    create(){
        this.add.image(0,0,"fondoInicio")
            .setOrigin(0)
            .setDisplaySize(this.scale.width, this.scale.height);

        this.add.text(180,200,"BTS ARMY TRIVIA",{
            fontSize:"30px",
            color:"#c77dff"
        }).setOrigin(0.5);

        let boton = this.add.rectangle(180,450,200,60,0x5a189a)
            .setInteractive();

        this.add.text(180,450,"COMENZAR",{
            fontSize:"20px",
            color:"#ffffff"
        }).setOrigin(0.5);

        boton.on("pointerdown",()=>{
            this.scene.start("TriviaScene",{ 
                vidas: 3,
                puntaje: 0,
                indice: 0 
            }); 
        });
    }
}

// ------------------- ESCENA DEL JUEGO -------------------
class TriviaScene extends Phaser.Scene {

    constructor(){
        super("TriviaScene");
    }

    init(data){
        this.vidas = data.vidas ?? 3; 
        this.puntaje = data.puntaje ?? 0;
        this.indice = data.indice ?? 0;
    }

    preload(){
        this.load.image("fondoJuego","fondo1.png");
    }

    create(){
        this.add.image(0,0,"fondoJuego")
            .setOrigin(0)
            .setDisplaySize(this.scale.width, this.scale.height);

        this.preguntas = [

            {pregunta:"¿Quién es el líder de BTS?", opciones:["Jimin","RM","Jungkook","V"], correcta:1},

            {pregunta:"¿En qué año debutó BTS?", opciones:["2011","2013","2015","2017"], correcta:1},

            {pregunta:"¿Cómo se llama el fandom de BTS?", opciones:["Blink","Army","Stay","Once"], correcta:1},

            {pregunta:"¿Quién es el miembro más joven (maknae)?", opciones:["Jin","J-Hope","Jungkook","Suga"], correcta:2},

            {pregunta:"¿Qué miembro es conocido como 'Worldwide Handsome'?", opciones:["Jin","RM","V","Jimin"], correcta:0},

            {pregunta:"¿Qué miembro también es conocido como Agust D?", opciones:["Suga","J-Hope","RM","Jungkook"], correcta:0},

            {pregunta:"¿Cuál es una de las canciones más famosas de BTS?", opciones:["Dynamite","Hello","Sorry","Energy"], correcta:0},

            {pregunta:"¿Qué miembro tiene el nombre real Kim Taehyung?", opciones:["Jungkook","V","Jin","RM"], correcta:1},

            {pregunta:"¿Qué canción fue su primer gran éxito global en inglés?", opciones:["Butter","Dynamite","Boy With Luv","Fire"], correcta:1},

            {pregunta:"¿Cuántos miembros tiene BTS?", opciones:["5","6","7","8"], correcta:2}

        ];

        this.textoVidas = this.add.text(20,20,"💜".repeat(this.vidas),{fontSize:"22px"});
        this.textoPuntaje = this.add.text(240,20,"Puntos: "+this.puntaje,{fontSize:"22px"});

        this.mostrarPregunta();
    }

    mostrarPregunta(){

        if(this.indice >= this.preguntas.length){
            this.scene.start("FinalScene",{gano:true,puntaje:this.puntaje});
            return;
        }

        let actual = this.preguntas[this.indice];

        this.textoPregunta = this.add.text(180,150,actual.pregunta,{
            fontSize:"20px",
            wordWrap:{width:300},
            align:"center"
        }).setOrigin(0.5);

        this.botones = [];

        for(let i=0;i<4;i++){

            let boton = this.add.rectangle(180,250+i*80,300,60,0x240046)
                .setInteractive();

            let texto = this.add.text(180,250+i*80,actual.opciones[i],{
                fontSize:"18px",
                color:"#ffffff"
            }).setOrigin(0.5);

            boton.on("pointerdown",()=>{ this.verificar(i); });

            this.botones.push(boton);
        }

        this.tiempoRestante = 10;

        this.textoTiempo = this.add.text(150,20,"⏳ 10",{fontSize:"22px"});

        this.temporizador = this.time.addEvent({
            delay: 1000,
            callback: ()=>{
                this.tiempoRestante--;

                this.textoTiempo.setText("⏳ " + this.tiempoRestante);

                if(this.tiempoRestante <= 0){

                    this.temporizador.remove();

                    this.vidas--;

                    this.textoVidas.setText("💜".repeat(this.vidas));

                    this.efectoRojo();

                    if(this.vidas <= 0){
                        this.scene.start("FinalScene",{gano:false,puntaje:this.puntaje});
                        return;
                    }

                    this.indice++;

                    this.time.delayedCall(800,()=>{
                        this.scene.restart({
                            vidas:this.vidas,
                            puntaje:this.puntaje,
                            indice:this.indice
                        });
                    });
                }
            },
            loop: true
        });
    }

    verificar(respuesta){

        let actual = this.preguntas[this.indice];

        this.temporizador.remove();

        if(respuesta === actual.correcta){

            this.puntaje++;

            this.textoPuntaje.setText("Puntos: "+this.puntaje);

            this.efectoVerde();

        }else{

            this.vidas--;

            this.textoVidas.setText("💜".repeat(this.vidas));

            this.efectoRojo();

            if(this.vidas <= 0){
                this.scene.start("FinalScene",{gano:false,puntaje:this.puntaje});
                return;
            }
        }

        this.indice++;

        this.time.delayedCall(800,()=>{
            this.scene.restart({
                vidas:this.vidas,
                puntaje:this.puntaje,
                indice:this.indice
            });
        });
    }

    efectoRojo(){
        let overlay = this.add.rectangle(180,320,360,640,0xff4dd2,0.4);
        this.tweens.add({targets: overlay, alpha: 0, duration: 400, onComplete: ()=> overlay.destroy()});
    }

    efectoVerde(){
        let overlay = this.add.rectangle(180,320,360,640,0x9d4edd,0.3);
        this.tweens.add({targets: overlay, alpha: 0, duration: 300, onComplete: ()=> overlay.destroy()});
    }
}

// ------------------- ESCENA FINAL -------------------
class FinalScene extends Phaser.Scene {

    constructor(){ super("FinalScene"); }

    init(data){

        this.gano = data.gano;
        this.puntaje = data.puntaje;

        let estrellas = 0;

        if(this.puntaje >= 7) estrellas = 3;
        else if(this.puntaje >= 4) estrellas = 2;
        else if(this.puntaje >= 2) estrellas = 1;

        let textoEstrellas = "💜".repeat(estrellas);

        this.add.text(180,360,textoEstrellas,{fontSize:"32px"}).setOrigin(0.5);
    }

    create(){

        this.cameras.main.setBackgroundColor("#10002b");

        let mensaje = this.gano ? "💜 ARMY MASTER 💜" : "💔 INTÉNTALO OTRA VEZ 💔";

        this.add.text(180,250,mensaje,{fontSize:"34px"}).setOrigin(0.5);

        this.add.text(180,320,"Puntaje: "+this.puntaje,{fontSize:"26px"}).setOrigin(0.5);

        let boton = this.add.rectangle(180,420,200,60,0x5a189a).setInteractive();

        this.add.text(180,420,"REINICIAR",{fontSize:"20px"}).setOrigin(0.5);

        boton.on("pointerdown",()=>{
            this.scene.start("InicioScene");
        });
    }
}

// ------------------- CONFIGURACIÓN DEL JUEGO -------------------
const config = {
    type: Phaser.AUTO,
    width: 360,
    height: 640,
    transparent: true,
    parent: "juego",
    scale:{
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    },
    scene:[InicioScene,TriviaScene,FinalScene]
};

const game = new Phaser.Game(config);

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js")
      .then((registration) => {
        console.log("Service Worker registrado:", registration.scope);
      })
      .catch((error) => {
        console.log("Error al registrar Service Worker:", error);
      });
  });
}