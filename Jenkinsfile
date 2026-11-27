pipeline {
    agent any
    tools {
       nodejs 'NodeJS-22'
    }
    stages {
        stage('Verificar Repositório') {
            steps {
                checkout([$class: 'GitSCM', branches: [[name: '*/main']], useRemoteConfigs:[[url: 'https://github.com/adssenacgit/20262prjint3manha-sinergia-frontend.git']]])
            }
        }
        stage('Instalar Dependências') {
           steps {
               sh 'node -v'
               sh 'npm install'
               //sh 'npm run build --configuration=production'
               sh 'npm run build -- --configuration=production --base-href=/sinergia/'
           }
        }
        stage('Construir Imagem Docker') {
            steps {
                script {
                    def appName = 'sinergia-frontend'
                    def imageTag = "${appName}:${env.BUILD_ID}"

                    // Construir a imagem Docker
                    sh "docker build -t ${imageTag} ."
                }
            }
        }

        stage('Fazer Deploy') {
            steps {
                script {
                    def appName = 'sinergia-frontend'
                    def imageTag = "${appName}:${env.BUILD_ID}"
                    // Parar e remover o container existente, se houver
                    sh "docker stop ${appName} || true"
                    sh "docker rm ${appName} || true"
                    // Executar o novo container
                    sh "docker run -d --name ${appName} --restart unless-stopped -p 2000:80 ${imageTag}"
                }
            }
        }
    }
    post {
        success {
            echo 'Deploy realizado com sucesso!'
        }
        failure {
            echo 'Houve um erro durante o deploy.'
        }
    }
}