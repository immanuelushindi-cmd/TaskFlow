from rest_framework import serializers
from .models import Workspace, Project, Column, Task, Comment

class WorkspaceSerializer(serializers.ModelSerializer):
    project_count = serializers.SerializerMethodField()
    class Meta:
        model = Workspace
        fields = ['id','name','description','color','project_count','created_at']
        read_only_fields = ['id','created_at']
    def get_project_count(self, obj): return obj.projects.count()

class TaskSerializer(serializers.ModelSerializer):
    assignee_name = serializers.CharField(source='assignee.full_name', read_only=True, default=None)
    comment_count = serializers.SerializerMethodField()
    class Meta:
        model = Task
        fields = ['id','column','title','description','priority','due_date','tags','order','completed','assignee','assignee_name','comment_count','created_at','updated_at']
        read_only_fields = ['id','created_at','updated_at']
    def get_comment_count(self, obj): return obj.comments.count()

class ColumnSerializer(serializers.ModelSerializer):
    tasks = TaskSerializer(many=True, read_only=True)
    class Meta:
        model = Column
        fields = ['id','name','order','color','tasks']

class ProjectSerializer(serializers.ModelSerializer):
    columns = ColumnSerializer(many=True, read_only=True)
    task_count = serializers.SerializerMethodField()
    class Meta:
        model = Project
        fields = ['id','workspace','name','description','status','deadline','emoji','columns','task_count','created_at']
        read_only_fields = ['id','created_at']
    def get_task_count(self, obj): return Task.objects.filter(column__project=obj).count()

class CommentSerializer(serializers.ModelSerializer):
    author_name = serializers.CharField(source='author.full_name', read_only=True)
    class Meta:
        model = Comment
        fields = ['id','text','author_name','created_at']
        read_only_fields = ['id','created_at']
